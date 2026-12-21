# Build CareQueue One

[Download the repository](https://github.com/vaishnavkrishnan2005-hub/carequeue-one/archive/refs/heads/main.zip) and extract it. Use one classic ESP32 DevKit and one ESP8266 D1 mini. Room 04 is fixed. The counter has one walk-in button on GPIO26. The display stays on this room.

## Pair and upload

1. See the [pin table, libraries and bench checks](README.md). Keep the private CareQueue One ESP32 key available. The staff code is separate.
2. Open the downloaded [setup.html](setup.html) locally, enter your Wi-Fi details and the private ESP32 key. Save both files from the same generation. The hosted copy is disabled.
3. Copy ESP32-Master.h into CareQueueUnits and name the copy Config.h. Open [CareQueueUnits.ino](CareQueueUnits/CareQueueUnits.ino), choose ESP32 Dev Module and upload.
4. Replace Config.h with a copy of Doctor-04.h, select the D1 mini board and upload the same sketch to the ESP8266. Replacing the generated pair requires reflashing both boards. Never publish these files.
5. Power the ESP32 with internet access and allow time synchronization. The ESP8266 joins its private Wi-Fi. On the regular Staff page check both signals. Use the real clock for the boards. Test mode is software only.
6. Issue a walk-in. Verify the OLED shows Next A001 and no current patient. At or after 9 AM IST, the first Next starts consultation. The second Next calls A001 on the matrix and speaker. A new booking in an idle room always waits for Next.

## Source map

| File | Purpose |
| --- | --- |
| CareQueueUnits/Config.example.h | Template only. Use setup.html for real settings. |
| CareQueueUnits/Master.h | ESP32 local network, sync endpoint and saved queue |
| CareQueueUnits/QueueCore.h | Local queue and offline journal |
| CareQueueUnits/DisplayCounter.h | MAX7219, DFPlayer, power status, counter and printer |
| CareQueueUnits/Doctor.h | OLED and five buttons |
| CareQueueUnits/DoctorLink.h and Pairing.h | Paired ESP8266 to ESP32 communication |
| CareQueue-Voice.zip | Copy the MP3 folder to the DFPlayer card. Track positions are fixed. Only A and Room 04 calls are used. |
| CareQueue/CareQueue.ino | Optional separate USB lookup station. Do not flash this onto the master. |

PlatformIO users can run `pio run -e counter` or `pio run -e doctor` in hardware/ with the corresponding Config.h. The blank example is for compilation only. Run the portable test with `g++ -std=c++11 tests/queue.cpp -o queue-test && ./queue-test`.
