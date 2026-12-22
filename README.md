# CareQueue One

[Patient booking](https://vaishnavkrishnan2005-hub.github.io/carequeue-one/#patient) · [Staff](https://vaishnavkrishnan2005-hub.github.io/carequeue-one/#staff) · [Waiting room](https://vaishnavkrishnan2005-hub.github.io/carequeue-one/#display) · [Kiosk](https://vaishnavkrishnan2005-hub.github.io/carequeue-one/#kiosk)

A single-doctor SRP prototype for General Medicine, Room 04. Only simulated A-series tokens are used. This project has its own queue database, device settings, local storage and test clock.

## Run the demonstration

1. For a software rehearsal, sign in to Staff. Start a new test at 8 AM and open the test patient link on another tab or phone. Starting a new test resets the shared rehearsal queue only.
2. Issue a walk-in A001, then book A002 online with no preference. Set time to 8:50 AM and confirm the online patient's arrival. A preferred appointment can delay the call. Patients can also report a delay, cancel or check in after being called.
3. Jump to 9 AM. Start consultation opens the room. Call next token calls A001. Use the waiting-room screen and enable sound once. Browser announcements support English, Malayalam and Hindi.
4. Advance again to call A002. A patient who has not checked in can still answer the call. Advancing past an unanswered call or marking absent moves that token to the missed list. Recall places it next.
5. Try the emergency halt, repeat, visit timer, breaks, manual or automatic average, priority and staff insights. Return to real time before using hardware.

## How estimates work

Online booking runs from 8 AM to 8 PM IST. Consultations start from 9 AM. Each confirmed booking takes the next number, independent of the appointment slot. Walk-ins and online patients share the queue. By default alternate slots are reserved, starting with a walk-in slot. Staff can adjust the split. A simultaneous walk-in takes priority within the one-second online booking window.

The forecast starts at 9 AM or now, whichever is later. It accounts for the remaining current visit and any break, then schedules one person at a time using the average duration. Each step takes the first eligible patient in queue order. A preferred time and a reported arrival time are lower bounds. If nobody is ready, the forecast advances to the earliest eligible time. A late start only delays a reservation when the queue actually runs into it. Empty slots add no wait. The timeline, people ahead and connected doctor display use this projected order. Only an explicit call moves a waiting patient into consultation. Recommended arrival is 15 minutes before the estimate. Automatic averaging uses up to five completed visits and starts with the configured average.

## Build and test

[Hardware setup and upload order](hardware/BUILD.md) · [Wiring](hardware/README.md) · [Optional keypad kiosk](hardware/KIOSK.md)

Use Node 24. Run `npm ci`, `npm test`, then `npm run build`. GitHub Pages serves index.html. The backend uses src/service.ts, src/hub.ts and src/queue.ts. The standalone adapter and schema are in server/. Configure DB, STAFF_HASH and COUNTER_HASH privately. Device keys and Wi-Fi settings must stay out of Git. Staff access is for a simulated classroom prototype only.

The live queue and test queue are separate. The ESP32 talks to the real-time queue only. Prepare for offline use before disconnecting the internet. Without a completed handover, the hub cannot safely issue tokens offline.

## Test without physical boards

Open the separate [Hardware simulator](https://vaishnavkrishnan2005-hub.github.io/carequeue-one/simulator.html). Sign in using the normal staff code and connect the virtual boards. This operates the **real shared queue** at the real IST clock, not the rehearsal queue. Use the virtual counter, doctor buttons, OLED, matrix, receipt and voice controls. The first Next starts the room; the second calls the first patient. Open the regular patient, staff or display page in another tab to see live updates. Disconnect before using physical hardware; a physical master also automatically preempts the virtual boards. After 12 seconds without a heartbeat the virtual priority expires. Offline hardware operation is not emulated.

For isolated rehearsals, sign in to Staff, set the test clock and use **Start new test**, the test patient view and normal staff controls. The rehearsal queue remains independent of the real queue.

To check overruns, issue five walk-ins and enable Auto average. Call the first patient. Use the time buttons to advance 10 minutes, press Next, then repeat for 15 and 8 minutes. During A004, advance 11 minutes. With an 11-minute average the estimate for A005 is another 4 minutes, based on the earlier 15-minute visit. Once no longer examples remain, the forecast extends in intervals of a quarter of the average rounded up, between 1 and 5 minutes. Manual mode uses these intervals directly. Only completed visits change the automatic average. A delay never calls a token automatically.

This is a software test of the connected protocol. Follow the hardware guide separately to check actual wiring, power, audio, printing, Wi-Fi and offline operation.
