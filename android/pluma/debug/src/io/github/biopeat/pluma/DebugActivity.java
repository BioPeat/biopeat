package io.github.biopeat.pluma;

import android.util.Log;

import java.io.InputStream;

/** Solo en «build.ps1 -Debug»: enseña cada estado sin NFC. biopeatpluma-debug://estado */
public final class DebugActivity extends MainActivity {
    @Override
    void startNfc() {
        String mode = getIntent().getData() == null ? "" : getIntent().getData().getHost();
        if ("replay".equals(mode)) {
            read(() -> {
                try (InputStream in = getAssets().open("nvp_datatest.txt")) {
                    PenReader.Reading r = PenReader.read(new Recording(in));
                    Log.i("PlumaDebug", r.doses + " " + r.payload);
                    return r;
                }
            });
        } else if ("reading".equals(mode)) {
            show(State.READING, R.string.read_title, getString(R.string.read_line));
        } else if ("done".equals(mode)) {
            showDone(96);
        } else if ("error".equals(mode)) {
            showProblem(PenReader.Problem.LOST);
        } else if ("off".equals(mode)) {
            show(State.NFC_OFF, R.string.off_title, getString(R.string.off_line));
        } else {
            showWaiting();
        }
    }
}
