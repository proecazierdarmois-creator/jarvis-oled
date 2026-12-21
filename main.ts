```typescript
//% color=#167D9A icon="\uf108" block="Jarvis OLED"
namespace jarvisOLED {

    const ADDRESS = 0x3C;
    const WIDTH = 128;
    const HEIGHT = 64;

    let frame = pins.createBuffer(1024);
    let ready = false;

    // Envoi des commandes à l'écran
    function sendCommands(values: number[]): void {
        let packet = pins.createBuffer(values.length + 1);
        packet[0] = 0x00;

        for (let i = 0; i < values.length; i++) {
            packet[i + 1] = values[i];
        }

        pins.i2cWriteBuffer(ADDRESS, packet, false);
    }

    // Initialisation OLED
    //% block="initialiser l'écran OLED 128x64"
    //% weight=100
    export function init(): void {
        sendCommands([
            0xAE,
            0xD5, 0x80,
            0xA8, 0x3F,
            0xD3, 0x00,
            0x40,
            0x8D, 0x14,
            0x20, 0x00,
            0xA1,
            0xC8,
            0xDA, 0x12,
            0x81, 0x7F,
            0xD9, 0xF1,
            0xDB, 0x40,
            0xA4,
            0xA6,
            0xAF
        ]);

        ready = true;
        clear();
        show();
    }

    // Effacer l'écran
    //% block="effacer l'écran"
    //% weight=90
    export function clear(): void {
        for (let i = 0; i < frame.length; i++) {
            frame[i] = 0;
        }
    }

    // Allumer un pixel
    //% block="allumer le pixel x %x y %y"
    //% weight=80
    export function pixel(x: number, y: number): void {
        x = Math.floor(x);
        y = Math.floor(y);

        if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
            return;
        }

        let index = x + Math.floor(y / 8) * WIDTH;
        frame[index] |= 1 << (y % 8);
    }

    // Rectangle
    //% block="dessiner un rectangle x %x y %y largeur %w hauteur %h"
    //% weight=70
    export function rectangle(x: number, y: number, w: number, h: number): void {
        if (w <= 0 || h <= 0) return;

        for (let dx = 0; dx < w; dx++) {
            pixel(x + dx, y);
            pixel(x + dx, y + h - 1);
        }

        for (let dy = 0; dy < h; dy++) {
            pixel(x, y + dy);
            pixel(x + w - 1, y + dy);
        }
    }

    // Rectangle rempli
    //% block="dessiner un rectangle rempli x %x y %y largeur %w hauteur %h"
    //% weight=60
    export function filledRectangle(x: number, y: number, w: number, h: number): void {
        if (w <= 0 || h <= 0) return;

        for (let dy = 0; dy < h; dy++) {
            for (let dx = 0; dx < w; dx++) {
                pixel(x + dx, y + dy);
            }
        }
    }

    // Rectangle arrondi
    //% block="dessiner un rectangle arrondi x %x y %y largeur %w hauteur %h rayon %r"
    //% weight=55
    export function roundRectangle(x: number, y: number, w: number, h: number, r: number): void {
        if (w <= 0 || h <= 0) return;

        r = Math.max(0, Math.min(r, Math.floor(Math.min(w, h) / 2)));

        if (r === 0) {
            rectangle(x, y, w, h);
            return;
        }

        for (let dx = x + r; dx < x + w - r; dx++) {
            pixel(dx, y);
            pixel(dx, y + h - 1);
        }

        for (let dy = y + r; dy < y + h - r; dy++) {
            pixel(x, dy);
            pixel(x + w - 1, dy);
        }

        for (let dy = 0; dy < r; dy++) {
            for (let dx = 0; dx < r; dx++) {
                if ((dx - r) * (dx - r) + (dy - r) * (dy - r) <= r * r) {
                    pixel(x + r - dx, y + r - dy);
                    pixel(x + w - r + dx - 1, y + r - dy);
                    pixel(x + r - dx, y + h - r + dy - 1);
                    pixel(x + w - r + dx - 1, y + h - r + dy - 1);
                }
            }
        }
    }

    // Rafraîchir l'écran
    //% block="rafraîchir l'écran"
    //% weight=50
    export function show(): void {
        if (!ready) return;

        for (let page = 0; page < 8; page++) {
            sendCommands([0xB0 + page, 0x00, 0x10]);

            for (let column = 0; column < WIDTH; column += 16) {
                let packet = pins.createBuffer(17);
                packet[0] = 0x40;

                for (let i = 0; i < 16; i++) {
                    packet[i + 1] = frame[page * WIDTH + column + i];
                }

                pins.i2cWriteBuffer(ADDRESS, packet, false);
            }
        }
    }
}
```
