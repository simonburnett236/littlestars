# Little Stars: Live pay widget, notification and family check-in (build plan, NOT built yet)

This is a plan only. Nothing is built or uploaded until Simon approves the mockups in `mockups/widget/` and `mockups/familycheckin/`.

## Pattern copied from Shift Pay (`/workspace/shift-pay-android`)
- `ShiftService.java`: a foreground service. A `Handler` ticks every 60 s with `postDelayed(tick,60000)`, rebuilds the notification and calls `ShiftWidget.updateAll()`. The channel is created with `IMPORTANCE_LOW`. The notification uses `setUsesChronometer(true)` and `setWhen(start)`. API 34+ uses `startForeground(..., FOREGROUND_SERVICE_TYPE_SPECIAL_USE)`. The service returns `START_STICKY`.
- `ShiftWidget.java` plus `res/xml/widget_info.xml`: `updatePeriodMillis="1800000"` (30 min) for when no shift is running.
- Manifest: `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE` and `RECEIVE_BOOT_COMPLETED`.

## Little Stars version (package in `/workspace/babysit-apk`)
1. **`CareService.java`** (copy of ShiftService)
   - "In care" means **any kid is checked in**, i.e. there's an open visit in the saved data mirror that `LittleStarsAndroid.mirror()` already writes.
   - The JS bridge gets a new `LittleStarsAndroid.careChanged(json)`. The web app calls it on every check-in and check-out, including family check-in.
     - If anyone is checked in, start the service.
     - If no one is, `stopForeground(STOP_FOREGROUND_REMOVE)` and `stopSelf()`.
   - Notification channel `live_pay`, "Live pay", is `IMPORTANCE_LOW`, with `setSound(null)`, `enableVibration(false)` and `setShowBadge(false)`. Builder settings: `setOnlyAlertOnce(true)`, `setSilent(true)`, `setOngoing(true)`, a chronometer from the first check-in, and a progress bar of earned out of $150.
   - Text: "Live pay · <Family> in care", "$X earned this week of $150.00". It never shows owed, past-due or balance figures.
   - Tick every 60 s: rebuild the notification and update the widget.
2. **`LivePayWidget.java`** plus `res/xml/livepay_widget_info.xml` (`updatePeriodMillis="1800000"`) and `res/layout/livepay_widget.xml`
   - Shows a ring (progress drawable), the $ amount, "earned this week · of $150.00", Mon–Thu day dots, and a "Live · in care" or "Not in care" dot.
   - During care, CareService pushes an update every minute. Otherwise the system's 30-minute update applies.
   - Tapping it opens the app.
3. **Earned-pay math** (display only; it doesn't touch the ledger or billing). Simon decided this on Nov 6.
   - Pay builds up **only while at least one of the family's kids is checked in**. When none are checked in it's **paused** and stays frozen at the amount from the last check-out.
     - The widget then says "Paused · last care <day time>", and there's no notification.
   - Overlapping siblings count once: the clock runs while *any* kid in the family is checked in. This matches the app's "longest kid each day" rule.
   - Hourly rate = day rate ÷ typical care day.
     - Day rate = weekly rate ÷ 4 = $37.50.
     - Typical care day = the average length of that family's past checked-in days (from saved check-in and check-out records), or **9 h** if there are none.
     - Example: Jones averages 7.5 h, so about $5.00/hr.
   - Caps: **$37.50 per day**, Mon–Thu only, and **$150 per week**. Fridays and weekends add nothing to Live pay.
   - In-app card: `setInterval` every 1 s while in care. Widget and notification: every 60 s while in care.
   - Mockup amounts:
     - Tue noon, in since 8:02: Mon $37.50 + Tue $19.83 = **$57.33**
     - Paused Tue 6:30 PM, last check-out 3:30 PM: **$74.83**
     - After Thu: **$150.00**
4. **Only ongoing notification:** past-due alerts stay in the app (banner, glow, home strip, one-time popup). No push notifications for money.
5. **Family check-in (web app):**
   - On the Here screen, kids are grouped by family, each under a family header button.
   - Tapping the header checks in every kid in that family who isn't checked in yet. If all are already in, it checks them all out after a confirm.
   - The header turns green when all are in and yellow when some are in.
   - Each kid's own Check in/out and Home/School buttons still work one kid at a time.
   - There is no "all kids" button.
6. **Tests:** family header checks in only that family's kids; a single kid can be checked out on their own; `careChanged` fires; Live pay math (builds only while checked in; paused when no one is in; average-day rate with a 9 h default; $37.50/day and $150/week caps; siblings counted once); billing and owed figures unchanged (full `test.mjs` still passes).
7. **Build:** `build.sh`, version bump 1.0.5. Upload to Drive "Play store files/Little Stars" only after Simon says OK.
