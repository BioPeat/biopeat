package io.github.biopeat.pluma;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import net.cacheux.nvplib.DataReader;
import net.cacheux.nvplib.NvpController;
import net.cacheux.nvplib.StopConditionUtilsKt;
import net.cacheux.nvplib.data.PenResult;
import net.cacheux.nvplib.data.PenResultData;

/**
 * Lee la pluma con nvplib y se queda con las dosis en crudo. nvplib solo las devuelve
 * convertidas a la hora del móvil, y al deshacer esa cuenta bailaría un segundo entre lecturas:
 * la web vería la misma dosis dos veces. Por eso aquí se miran también los bytes que pasan.
 */
final class PenReader implements DataReader {
    interface Transport {
        byte[] transceive(byte[] data) throws IOException;
    }

    enum Problem { NOT_A_PEN, LOST, BAD_DATA, EMPTY }

    static final class PenException extends RuntimeException {
        final Problem problem;

        PenException(Problem problem, Throwable cause) {
            super(problem.name(), cause);
            this.problem = problem;
        }
    }

    static final class Reading {
        final String payload;
        final int doses;

        Reading(String payload, int doses) {
            this.payload = payload;
            this.doses = doses;
        }
    }

    private static final int VALID_FLAG = 0x08000000;
    private static final int APDU_PRST = 0xE700;
    private static final int EVENT_REPORT = 0x0101;
    private static final int GET_RESPONSE = 0x0203;
    private static final int SEGMENT_DATA = 0x0D21;
    private static final long MAX_MILLIS = 60_000;

    private final Transport transport;
    private final long started = System.nanoTime();
    private final ByteArrayOutputStream message = new ByteArrayOutputStream();
    private final List<PenPayload.Dose> doses = new ArrayList<>();
    private int expected;
    private boolean first = true;
    private long infoSeconds;
    private byte[] lastBlock;

    private PenReader(Transport transport) {
        this.transport = transport;
    }

    static Reading read(Transport transport) {
        return new PenReader(transport).run();
    }

    private Reading run() {
        PenResult result;
        try {
            result = new NvpController(this).dataRead(StopConditionUtilsKt.getNoStopCondition());
        } catch (PenException e) {
            throw e;
        } catch (RuntimeException e) {
            throw new PenException(Problem.BAD_DATA, e);
        }
        if (!(result instanceof PenResult.Success)) {
            throw new PenException(Problem.BAD_DATA, null);
        }
        PenResultData data = ((PenResult.Success) result).getData();
        long clock = data.getStartTime() & 0xFFFFFFFFL;
        if (data.getSerial().isEmpty() || clock == 0 || infoSeconds == 0) {
            throw new PenException(Problem.BAD_DATA, null);
        }
        int count = PenPayload.select(doses).size();
        if (count == 0) throw new PenException(Problem.EMPTY, null);
        return new Reading(
                PenPayload.encode(data.getSerial(), infoSeconds - clock, doses), count);
    }

    @Override
    public byte[] readData(byte[] input) {
        if ((System.nanoTime() - started) / 1_000_000 > MAX_MILLIS) {
            throw new PenException(Problem.BAD_DATA, null);
        }
        byte[] out;
        try {
            out = transport.transceive(input);
        } catch (IOException e) {
            throw new PenException(Problem.LOST, e);
        }
        boolean ok = out.length >= 2
                && (out[out.length - 2] & 0xFF) == 0x90 && out[out.length - 1] == 0;
        // El primer mensaje pide la aplicación NFC: las tarjetas que no la tienen acaban aquí.
        if (first && !ok) throw new PenException(Problem.NOT_A_PEN, null);
        first = false;
        if (ok) collect(input, out);
        return out;
    }

    @Override
    public void onDataSent(byte[] data) {}

    @Override
    public void onDataReceived(byte[] data) {}

    /** Junta los trozos de cada mensaje: primero se lee su longitud (2 bytes) y luego el resto. */
    private void collect(byte[] in, byte[] out) {
        if (in.length != 5 || (in[1] & 0xFF) != 0xB0) return;
        int offset = (in[2] & 0xFF) << 8 | (in[3] & 0xFF);
        int size = out.length - 2;
        if (offset == 0) {
            message.reset();
            expected = size == 2 ? (out[0] & 0xFF) << 8 | (out[1] & 0xFF) : 0;
            return;
        }
        message.write(out, 0, size);
        if (expected > 0 && message.size() >= expected) {
            expected = 0;
            parse(message.toByteArray());
        }
    }

    private void parse(byte[] msg) {
        if (msg.length < 7) return;
        boolean hasId = (msg[0] & 0x08) != 0;
        int start = hasId ? 8 + (msg[3] & 0xFF) : 7;
        if (msg.length < start + 12) return;
        ByteBuffer b = ByteBuffer.wrap(msg, start, msg.length - start);
        if (u16(b) != APDU_PRST) return;
        b.getInt(); // longitudes
        b.getShort(); // invokeId
        int kind = u16(b);
        if (kind == GET_RESPONSE) {
            infoSeconds = System.currentTimeMillis() / 1000;
            return;
        }
        if (kind != EVENT_REPORT || b.remaining() < 26) return;
        b.getShort(); // longitud
        b.getShort(); // handle
        b.getInt(); // reloj de la pluma
        if (u16(b) != SEGMENT_DATA) return;
        b.getShort(); // longitud
        byte[] block = Arrays.copyOfRange(msg, b.position(), msg.length);
        if (Arrays.equals(block, lastBlock)) return; // la pluma ha repetido el envío
        lastBlock = block;
        b.getShort(); // instancia
        b.getInt(); // índice
        int count = b.getInt();
        b.getInt(); // estado y tamaño
        for (int i = 0; i < count && b.remaining() >= 12; i++) {
            long time = b.getInt() & 0xFFFFFFFFL;
            int tenths = b.getInt() & 0xFFFF;
            if (b.getInt() == VALID_FLAG) doses.add(new PenPayload.Dose(time, tenths));
        }
    }

    private static int u16(ByteBuffer b) {
        return b.getShort() & 0xFFFF;
    }
}
