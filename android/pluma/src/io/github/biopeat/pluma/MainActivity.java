package io.github.biopeat.pluma;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.nfc.NfcAdapter;
import android.nfc.Tag;
import android.nfc.tech.IsoDep;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

public class MainActivity extends Activity {
    enum State { WAITING, READING, DONE, ERROR, NFC_OFF, NO_NFC }

    private static final String WEB = "https://biopeat.github.io/biopeat/#bp-pen=";
    private static final int READER_FLAGS = NfcAdapter.FLAG_READER_NFC_A
            | NfcAdapter.FLAG_READER_NFC_B | NfcAdapter.FLAG_READER_NFC_V
            | NfcAdapter.FLAG_READER_SKIP_NDEF_CHECK;
    private static final int TIMEOUT_MS = 3000;
    private static final int OPEN_DELAY_MS = 700;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy = new AtomicBoolean();
    private NfcAdapter nfc;
    private boolean visible;
    private String pendingUrl;
    private IllustrationView art;
    private TextView title;
    private TextView line;
    private View button;

    private final Runnable open = this::openWeb;
    private final BroadcastReceiver nfcChanges = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            startNfc();
        }
    };

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setContentView(R.layout.main);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        art = findViewById(R.id.art);
        title = findViewById(R.id.title);
        line = findViewById(R.id.line);
        button = findViewById(R.id.button);
        button.setOnClickListener(v -> openNfcSettings());
        fitSystemBars(findViewById(R.id.root));
        nfc = NfcAdapter.getDefaultAdapter(this);
    }

    @SuppressWarnings("deprecation")
    private void fitSystemBars(View root) {
        root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        root.setOnApplyWindowInsetsListener((v, i) -> {
            int left = i.getSystemWindowInsetLeft();
            int right = i.getSystemWindowInsetRight();
            if (Build.VERSION.SDK_INT >= 28 && i.getDisplayCutout() != null) {
                left = Math.max(left, i.getDisplayCutout().getSafeInsetLeft());
                right = Math.max(right, i.getDisplayCutout().getSafeInsetRight());
            }
            v.setPadding(left, i.getSystemWindowInsetTop(),
                    right, i.getSystemWindowInsetBottom());
            return i;
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
        registerReceiver(nfcChanges, new IntentFilter(NfcAdapter.ACTION_ADAPTER_STATE_CHANGED));
        startNfc();
        if (pendingUrl != null) art.postDelayed(open, OPEN_DELAY_MS);
    }

    @Override
    protected void onPause() {
        visible = false;
        art.removeCallbacks(open);
        unregisterReceiver(nfcChanges);
        if (nfc != null) nfc.disableReaderMode(this);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        worker.shutdown();
        super.onDestroy();
    }

    void startNfc() {
        if (pendingUrl != null) return;
        if (nfc == null) {
            show(State.NO_NFC, R.string.none_title, getString(R.string.none_line));
        } else if (!nfc.isEnabled()) {
            show(State.NFC_OFF, R.string.off_title, getString(R.string.off_line));
        } else {
            if (!busy.get()) showWaiting();
            Bundle extras = new Bundle();
            // Comprobar menos a menudo si sigue ahí estorba menos a la lectura.
            extras.putInt(NfcAdapter.EXTRA_READER_PRESENCE_CHECK_DELAY, 1000);
            nfc.enableReaderMode(this, this::onTag, READER_FLAGS, extras);
        }
    }

    private void onTag(Tag tag) {
        IsoDep iso = IsoDep.get(tag);
        if (iso == null) {
            runOnUiThread(() -> {
                if (!busy.get() && pendingUrl == null) {
                    showProblem(PenReader.Problem.NOT_A_PEN);
                }
            });
            return;
        }
        read(() -> {
            try (IsoDep link = iso) {
                link.connect();
                link.setTimeout(TIMEOUT_MS);
                return PenReader.read(link::transceive);
            }
        });
    }

    interface Job {
        PenReader.Reading run() throws IOException;
    }

    void read(Job job) {
        if (!busy.compareAndSet(false, true)) return;
        runOnUiThread(() -> {
            if (busy.get()) show(State.READING, R.string.read_title, getString(R.string.read_line));
        });
        worker.execute(() -> {
            PenReader.Reading ok = null;
            PenReader.Problem problem = null;
            try {
                ok = job.run();
            } catch (PenReader.PenException e) {
                problem = e.problem;
            } catch (IOException | SecurityException e) {
                problem = PenReader.Problem.LOST;
            } catch (RuntimeException e) {
                problem = PenReader.Problem.BAD_DATA;
            }
            final PenReader.Reading reading = ok;
            final PenReader.Problem failed = problem;
            runOnUiThread(() -> {
                busy.set(false);
                if (isFinishing() || isDestroyed()) return;
                if (reading != null) finished(reading);
                else if (visible) showProblem(failed);
            });
        });
    }

    private void finished(PenReader.Reading reading) {
        pendingUrl = WEB + reading.payload;
        showDone(reading.doses);
        buzz();
        if (visible) art.postDelayed(open, OPEN_DELAY_MS);
    }

    /** Vibración del sistema: no necesita pedir otro permiso. */
    private void buzz() {
        art.performHapticFeedback(Build.VERSION.SDK_INT >= 30
                ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.LONG_PRESS);
    }

    private void openWeb() {
        Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(pendingUrl))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(view);
            finish();
        } catch (ActivityNotFoundException e) {
            pendingUrl = null;
            show(State.ERROR, R.string.error_title, getString(R.string.error_browser));
        }
    }

    private void openNfcSettings() {
        try {
            startActivity(new Intent(Settings.ACTION_NFC_SETTINGS));
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Settings.ACTION_SETTINGS));
        }
    }

    void showWaiting() {
        show(State.WAITING, R.string.wait_title, getString(R.string.wait_line));
    }

    void showDone(int doses) {
        show(State.DONE, R.string.done_title,
                getResources().getQuantityString(R.plurals.done_line, doses, doses));
    }

    void showProblem(PenReader.Problem problem) {
        int text = R.string.error_data;
        if (problem == PenReader.Problem.LOST) text = R.string.error_lost;
        if (problem == PenReader.Problem.NOT_A_PEN) text = R.string.error_other;
        if (problem == PenReader.Problem.EMPTY) text = R.string.error_empty;
        show(State.ERROR, R.string.error_title, getString(text));
    }

    void show(State state, int titleText, String lineText) {
        art.setState(state);
        title.setText(titleText);
        line.setText(lineText);
        button.setVisibility(state == State.NFC_OFF ? View.VISIBLE : View.GONE);
    }
}
