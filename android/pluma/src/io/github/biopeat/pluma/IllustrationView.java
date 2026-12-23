package io.github.biopeat.pluma;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.util.AttributeSet;
import android.view.View;
import android.view.animation.LinearInterpolator;

/** Dibujo de línea: la parte de arriba de la pluma tocando la espalda del móvil. */
public final class IllustrationView extends View {
    private static final float W = 220, H = 184;
    private static final float TOUCH_X = 146, TOUCH_Y = 84, ANGLE = -30;

    private final Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final int text;
    private final int gold;
    private final int soft;
    private final ValueAnimator waves = ValueAnimator.ofFloat(0, 1);
    private MainActivity.State state = MainActivity.State.WAITING;

    public IllustrationView(Context context, AttributeSet attrs) {
        super(context, attrs);
        text = context.getColor(R.color.text);
        gold = context.getColor(R.color.gold);
        soft = context.getColor(R.color.soft);
        fill.setColor(context.getColor(R.color.card));
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeCap(Paint.Cap.ROUND);
        stroke.setStrokeJoin(Paint.Join.ROUND);
        waves.setRepeatCount(ValueAnimator.INFINITE);
        waves.setInterpolator(new LinearInterpolator());
        waves.addUpdateListener(a -> invalidate());
    }

    void setState(MainActivity.State next) {
        state = next;
        waves.setDuration(next == MainActivity.State.READING ? 900 : 2200);
        animateIfNeeded();
        invalidate();
    }

    private boolean active() {
        return state == MainActivity.State.WAITING || state == MainActivity.State.READING;
    }

    private void animateIfNeeded() {
        if (active() && isAttachedToWindow() && getWindowVisibility() == VISIBLE) {
            if (!waves.isStarted()) waves.start();
        } else {
            waves.cancel();
        }
    }

    @Override
    protected void onWindowVisibilityChanged(int visibility) {
        super.onWindowVisibilityChanged(visibility);
        animateIfNeeded();
    }

    @Override
    protected void onDetachedFromWindow() {
        waves.cancel();
        super.onDetachedFromWindow();
    }

    @Override
    protected void onDraw(Canvas c) {
        float scale = Math.min(getWidth() / W, getHeight() / H);
        c.translate((getWidth() - W * scale) / 2, (getHeight() - H * scale) / 2);
        c.scale(scale, scale);
        phone(c);
        if (active()) drawWaves(c);
        pen(c);
        if (state == MainActivity.State.DONE) check(c);
    }

    private void phone(Canvas c) {
        line(soft, 2);
        c.drawRoundRect(116, 10, 204, 174, 14, 14, stroke);
        c.drawRoundRect(126, 20, 150, 44, 7, 7, stroke);
        c.drawCircle(138, 32, 5, stroke);
    }

    private void drawWaves(Canvas c) {
        float t = waves.isRunning() ? (Float) waves.getAnimatedValue() : 0.5f;
        for (int i = 0; i < 3; i++) {
            float r = 13 + i * 10;
            double pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t - i / 3f));
            line(gold, 2.4f);
            stroke.setAlpha((int) (70 + 185 * pulse));
            c.drawArc(TOUCH_X - r, TOUCH_Y - r, TOUCH_X + r, TOUCH_Y + r,
                    ANGLE - 48, 96, false, stroke);
        }
    }

    private void pen(Canvas c) {
        c.save();
        c.translate(TOUCH_X, TOUCH_Y);
        c.rotate(ANGLE);
        part(c, -16, -7, 0, 7, 3, gold);
        part(c, -104, -11, -16, 11, 5, text);
        part(c, -146, -9, -104, 9, 6, text);
        line(text, 2);
        c.drawRoundRect(-54, -4.5f, -32, 4.5f, 2.5f, 2.5f, stroke);
        c.drawLine(-136, 0, -114, 0, stroke);
        c.restore();
    }

    private void part(Canvas c, float l, float t, float r, float b, float round, int color) {
        c.drawRoundRect(l, t, r, b, round, round, fill);
        line(color, 2.2f);
        c.drawRoundRect(l, t, r, b, round, round, stroke);
    }

    private void check(Canvas c) {
        line(gold, 3);
        c.drawCircle(168, 132, 16, stroke);
        c.drawLine(161, 132, 166, 137, stroke);
        c.drawLine(166, 137, 176, 126, stroke);
    }

    private void line(int color, float width) {
        stroke.setColor(color);
        stroke.setStrokeWidth(width);
    }
}
