package io.github.biopeat.pluma;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

/** Pluma de mentira: contesta con una lectura grabada y apunta lo que se le envía. */
public final class Recording implements PenReader.Transport {
    final List<byte[]> answers = new ArrayList<>();
    final ByteArrayOutputStream sent = new ByteArrayOutputStream();
    int next;

    public Recording(InputStream in) throws IOException {
        BufferedReader r = new BufferedReader(new InputStreamReader(in, "US-ASCII"));
        ByteArrayOutputStream now = null;
        for (String l; (l = r.readLine()) != null; ) {
            if (!l.startsWith("0x")) continue;
            if (l.startsWith("0x00000000")) {
                if (now != null) answers.add(now.toByteArray());
                now = new ByteArrayOutputStream();
            }
            String hex = l.substring(11, Math.min(l.length(), 58)).trim();
            for (String b : hex.split(" +")) now.write(Integer.parseInt(b, 16));
        }
        if (now != null) answers.add(now.toByteArray());
    }

    @Override
    public byte[] transceive(byte[] data) throws IOException {
        sent.write(data);
        if (next >= answers.size()) throw new IOException("fin de la grabación");
        return answers.get(next++);
    }
}
