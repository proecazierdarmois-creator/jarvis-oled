namespace jarvisOLED {

    const ADDRESS = 0x3C;
    const WIDTH = 128;
    const HEIGHT = 64;

    let frame = pins.createBuffer(1024);

    function sendCommands(values: number[]): void {
        let packet = pins.createBuffer(values.length + 1);
        packet[0] = 0x00;

        for (let i = 0; i < values.length; i++) {
            packet[i + 1] = values[i];
        }

        pins.i2cWriteBuffer(ADDRESS, packet);
    }

    //% block="initialiser OLED largeur %width hauteur %height"
    //% width.defl=128
    //% height.defl=64
    export function init(width: number, height: number): void {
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
            0x81, 0xCF,
            0xD9, 0xF1,
            0xDB, 0x40,
            0xA4,
            0xA6,
            0xAF
        ]);

        clear();
        show();
    }

    //% block="effacer OLED"
    export function clear(): void {
        for (let i = 0; i < 1024; i++) {
            frame[i] = 0;
        }
    }

    //% block="pixel x $x y $y allumer"
    export function pixel(x: number, y: number): void {
        if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
            return;
        }

        let index = x + Math.idiv(y, 8) * WIDTH;
        frame[index] |= 1 << (y % 8);
    }

    //% block="rectangle x $x y $y largeur $w hauteur $h"
    export function rectangle(x: number, y: number, w: number, h: number): void {
        for (let i = x; i < x + w; i++) {
            pixel(i, y);
            pixel(i, y + h - 1);
        }

        for (let j = y; j < y + h; j++) {
            pixel(x, j);
            pixel(x + w - 1, j);
        }
    }

    //% block="rectangle rempli x $x y $y largeur $w hauteur $h"
    export function filledRectangle(x: number, y: number, w: number, h: number): void {
        for (let i = x; i < x + w; i++) {
            for (let j = y; j < y + h; j++) {
                pixel(i, j);
            }
        }
    }

    //% block="rectangle arrondi x $x y $y largeur $w hauteur $h rayon $r"
    export function roundRectangle(
        x: number,
        y: number,
        w: number,
        h: number,
        r: number
    ): void {
        if (w <= 0 || h <= 0 || r < 0) return;

        if (r > Math.min(w, h) / 2) {
            r = Math.idiv(Math.min(w, h), 2);
        }

        for (let i = x + r; i < x + w - r; i++) {
            pixel(i, y);
            pixel(i, y + h - 1);
        }

        for (let j = y + r; j < y + h - r; j++) {
            pixel(x, j);
            pixel(x + w - 1, j);
        }

        for (let a = 0; a <= r; a++) {
            for (let b = 0; b <= r; b++) {
                if ((a - r) * (a - r) + (b - r) * (b - r) <= r * r) {
                    pixel(x + r - a, y + r - b);
                    pixel(x + w - r - 1 + a, y + r - b);
                    pixel(x + r - a, y + h - r - 1 + b);
                    pixel(x + w - r - 1 + a, y + h - r - 1 + b);
                }
            }
        }
    }

    //% block="afficher OLED"
    export function show(): void {
        sendCommands([0x21, 0, 127, 0x22, 0, 7]);

        for (let i = 0; i < 1024; i += 16) {
            let packet = pins.createBuffer(17);
            packet[0] = 0x40;

            for (let j = 0; j < 16; j++) {
                packet[j + 1] = frame[i + j];
            }

            pins.i2cWriteBuffer(ADDRESS, packet);
        }
    }
}
