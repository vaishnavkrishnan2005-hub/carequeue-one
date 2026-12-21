#pragma once
// Copy to Config.h on your computer. A private setup helper is in hardware/.
// Enter the same local network name and password on every board.
#define CQ_AP_NAME "CareQueue-One"
#define CQ_AP_PASS ""
#ifdef ESP32
#define CQ_SSID ""             // Internet uplink (2.4 GHz)
#define CQ_PASS ""
#define CQ_DEVICE_KEY ""       // New CareQueue One ESP32 key
#define CQ_ROOM_KEYS {""}  // one private key for 04
#define CQ_PRINTER_BAUD 9600
#define CQ_VOICE_MASK 7       // English 1, Malayalam 2, Hindi 4
#define CQ_FLIP_MATRIX false
#define CQ_ROTATE_MATRIX 0
#else
#define CQ_ROOM 0             // Room 04
#define CQ_ROOM_KEY ""        // Only the matching pairing secret
#endif
