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
3. **Earned-pay math** (display only; it doesn't touch the ledger or billing)
   - Weekly rate R (currently $150) divided by 4 equals the day rate ($37.50). Each Mon–Thu day builds up evenly from 0:00 to 24:00, and the total is capped at R.
   - It uses the family's current rate, from the same rate lookup the app uses for bills.
   - In-app Live pay card: `setInterval` every 1 s. Widget and notification: every 60 s in care.
4. **Only ongoing notification:** past-due alerts stay in the app (banner, glow, home strip, one-time popup). No push notifications for money.
5. **Family check-in (web app):**
   - On the Here screen, kids are grouped by family, each under a family header button.
   - Tapping the header checks in every kid in that family who isn't checked in yet. If all are already in, it checks them all out after a confirm.
   - The header turns green when all are in and yellow when some are in.
   - Each kid's own Check in/out and Home/School buttons still work one kid at a time.
   - There is no "all kids" button.
6. **Tests:** family header checks in only that family's kids; a single kid can be checked out on their own; `careChanged` fires; Live pay math (Tue noon = $56.25, after Thu = $150.00, capped); billing and owed figures unchanged (full `test.mjs` still passes).
7. **Build:** `build.sh`, version bump 1.0.5. Upload to Drive "Play store files/Little Stars" only after Simon says OK.
