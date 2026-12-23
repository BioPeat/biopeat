package io.github.biopeat.pluma;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;

/** Codifica la carga 1.pluma.base.datos que entiende la web. Sin nada de Android. */
final class PenPayload {
    static final int MAX_DOSES = 800;
    static final int MAX_TENTHS = 1500;

    /** Dosis tal como la guarda la pluma: segundos de su reloj y décimas de unidad. */
    static final class Dose {
        final long time;
        final int tenths;

        Dose(long time, int tenths) {
            this.time = time;
            this.tenths = tenths;
        }
    }

    private PenPayload() {}

    /** Dosis que se envían: en rango, de más antigua a más nueva y solo las últimas 800. */
    static List<Dose> select(List<Dose> doses) {
        List<Dose> out = new ArrayList<>();
        for (Dose d : doses) {
            if (d.tenths >= 1 && d.tenths <= MAX_TENTHS) out.add(d);
        }
        out.sort(Comparator.comparingLong(d -> d.time));
        int extra = out.size() - MAX_DOSES;
        return extra > 0 ? out.subList(extra, out.size()) : out;
    }

    static String encode(String serial, long base, List<Dose> doses) {
        List<Dose> list = select(doses);
        ByteBuffer buf = ByteBuffer.allocate(list.size() * 6);
        for (Dose d : list) buf.putInt((int) d.time).putShort((short) d.tenths);
        String data = Base64.getUrlEncoder().withoutPadding().encodeToString(buf.array());
        return "1." + penId(serial) + "." + base + "." + data;
    }

    /** Primeros 8 caracteres hex del SHA-256: identifica la pluma sin revelar su número. */
    static String penId(String serial) {
        try {
            byte[] h = MessageDigest.getInstance("SHA-256")
                    .digest(serial.getBytes(StandardCharsets.UTF_8));
            return String.format("%08x", ByteBuffer.wrap(h).getInt());
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
