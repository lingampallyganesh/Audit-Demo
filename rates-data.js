/*
 * rates-data.js
 * Sales Audit Base Rates and Allowed Unit-Rate Ranges
 *
 * Source:
 * app/engines/sales_engine/config
 *
 * Generated:
 * 2026-08-06 10:49:06
 *
 * IMPORTANT:
 * This file contains the complete source slab configuration.
 * Do not remove individual entries.
 */

(function (global) {
    "use strict";

    const RATES = [];

    // ------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------

    function add(category, product, baseMin, baseMax, allowedMin, allowedMax, rule) {
        RATES.push({
            category,
            product,
            baseMin,
            baseMax,
            allowedMin,
            allowedMax,
            rule
        });
    }

    function metal(product, min, max, allowedMin, allowedMax) {
        add(
            "METAL",
            product,
            min,
            max,
            allowedMin,
            allowedMax,
            "base +/-15%"
        );
    }

    function diamond(product, min, max, allowedMin, allowedMax) {
        add(
            "DIAMOND/POLKI",
            product,
            min,
            max,
            allowedMin,
            allowedMax,
            "+25% then +/-15%"
        );
    }

    function gemstone(product, value, allowedMin, allowedMax) {
        add(
            "GEMSTONE",
            product,
            value,
            value,
            allowedMin,
            allowedMax,
            "slab +/-15%"
        );
    }

    function fixed(category, product, min, max, rule) {
        add(
            category,
            product,
            min,
            max,
            min,
            max,
            rule
        );
    }

    function minOnly(category, product, min) {
        add(
            category,
            product,
            `${min}+`,
            `${min}+`,
            `${min}+`,
            `${min}+`,
            "min only"
        );
    }

    /*
     * Adds a gemstone slab.
     *
     * We calculate the allowed range exactly from +/-15%.
     * Using Number(...toFixed(10)) avoids floating point noise.
     */
    function gemstoneSlab(product, value) {
        const low = Number((value * 0.85).toFixed(10));
        const high = Number((value * 1.15).toFixed(10));

        gemstone(product, value, low, high);
    }

    /*
     * Adds a complete list of gemstone slabs.
     */
    function gemstoneSlabs(product, values) {
        values.forEach(value => gemstoneSlab(product, value));
    }

    // ------------------------------------------------------------
    // METALS
    // ------------------------------------------------------------

    metal("GOLD ORNAMENTS 14K", 8740, 10000, 7429, 11500);
    metal("GOLD ORNAMENTS 18K", 11800, 12000, 10030, 13800);
    metal("CUSTOMER GOLD ORNAMENTS 18K", 11800, 12000, 10030, 13800);
    metal("CUSTOMER GOLD ORNAMENTS 22K", 14500, 15000, 12325, 17250);
    metal("GOLD ORNAMENTS 22K", 14500, 15000, 12325, 17250);
    metal("GOLD ORNAMENTS JADAU", 14500, 14999, 12325, 17248.85);
    metal("STANDARD GOLD 24K", 15700, 16000, 13345, 18400);
    metal("SILVER ARTICLES", 170, 200, 144.5, 230);

    // ------------------------------------------------------------
    // DIAMOND / POLKI - DI. RA
    // ------------------------------------------------------------

    diamond("DI. RA 10", 10000, 15000, 10625, 21562.5);
    diamond("DI. RA 15", 15000, 20000, 15937.5, 28750);
    diamond("DI. RA 20", 20000, 25000, 21250, 35937.5);
    diamond("DI. RA 25", 25000, 30000, 26562.5, 43125);
    diamond("DI. RA 30", 30000, 35000, 31875, 50312.5);
    diamond("DI. RA 35", 35000, 40000, 37187.5, 57500);
    diamond("DI. RA 40", 40000, 45000, 42500, 64687.5);
    diamond("DI. RA 45", 45000, 50000, 47812.5, 71875);
    diamond("DI. RA 50", 50000, 60000, 53125, 86250);
    diamond("DI. RA 60", 60000, 70000, 63750, 100625);
    diamond("DI. RA 70", 70000, 80000, 74375, 115000);
    diamond("DI. RA 80", 80000, 90000, 85000, 129375);
    diamond("DI. RA 90", 90000, 100000, 95625, 143750);
    diamond("DI. RA 100", 100000, 110000, 106250, 158125);
    diamond("DI. RA 110", 110000, 120000, 116875, 172500);
    diamond("DI. RA 120", 120000, 130000, 127500, 186875);
    diamond("DI. RA 130", 130000, 140000, 138125, 201250);
    diamond("DI. RA 140", 140000, 150000, 148750, 215625);
    diamond("DI. RA 150", 150000, 160000, 159375, 230000);
    diamond("DI. RA 160", 160000, 170000, 170000, 244375);
    diamond("DI. RA 170", 170000, 180000, 180625, 258750);
    diamond("DI. RA 180", 180000, 190000, 191250, 273125);
    diamond("DI. RA 190", 190000, 200000, 201875, 287500);

    // ------------------------------------------------------------
    // DIAMOND / POLKI - DI. RC
    // ------------------------------------------------------------

    diamond("DI. RC 1", 14000, 14000, 14875, 20125);
    diamond("DI. RC 2", 17000, 17000, 18062.5, 24437.5);
    diamond("DI. RC 3", 23000, 23000, 24437.5, 33062.5);
    diamond("DI. RC 4", 29000, 29000, 30812.5, 41687.5);
    diamond("DI. RC 5", 34000, 34000, 36125, 48875);
    diamond("DI. RC 6", 38000, 38000, 40375, 54625);
    diamond("DI. RC 7", 42000, 42000, 44625, 60375);
    diamond("DI. RC 8", 45000, 45000, 47812.5, 64687.5);
    diamond("DI. RC 9", 50000, 50000, 53125, 71875);
    diamond("DI. RC 10", 54000, 54000, 57375, 77625);
    diamond("DI. RC 11", 60000, 60000, 63750, 86250);
    diamond("DI. RC 12", 61000, 61000, 64812.5, 87687.5);
    diamond("DI. RC 13", 65000, 65000, 69062.5, 93437.5);
    diamond("DI. RC 14", 70000, 70000, 74375, 100625);
    diamond("DI. RC 15", 75000, 75000, 79687.5, 107812.5);
    diamond("DI. RC 16", 80000, 80000, 85000, 115000);
    diamond("DI. RC 17", 82000, 82000, 87125, 117875);
    diamond("DI. RC 18", 91000, 91000, 96687.5, 130812.5);
    diamond("DI. RC 19", 95000, 95000, 100937.5, 136562.5);
    diamond("DI. RC 20", 100000, 100000, 106250, 143750);
    diamond("DI. RC 21", 105000, 105000, 111562.5, 150937.5);
    diamond("DI. RC 22", 110000, 110000, 116875, 158125);
    diamond("DI. RC 23", 115000, 115000, 122187.5, 165312.5);
    diamond("DI. RC 24", 125000, 125000, 132812.5, 179687.5);
    diamond("DI. RC 25", 130000, 130000, 138125, 186875);
    diamond("DI. RC 26", 135000, 135000, 143437.5, 194062.5);
    diamond("DI. RC 30", 165000, 165000, 175312.5, 237187.5);

    // ------------------------------------------------------------
    // DIAMOND / POLKI - BEADS
    // ------------------------------------------------------------

    fixed(
        "DIAMOND/POLKI",
        "DI. BEADS",
        1500,
        1500,
        "fixed band"
    );

    fixed(
        "DIAMOND/POLKI",
        "DI. BEADS 1",
        1000,
        1000,
        "fixed band"
    );

    fixed(
        "DIAMOND/POLKI",
        "DI. BEADS 2",
        1500,
        1500,
        "fixed band"
    );

    fixed(
        "DIAMOND/POLKI",
        "DI. BEADS 3",
        2700,
        2700,
        "fixed band"
    );

    // ------------------------------------------------------------
    // DIAMONDS LOOSE - DI. RA
    // ------------------------------------------------------------

    diamond("DIAMONDS LOOSE DI. RA 10", 10000, 15000, 10625, 21562.5);
    diamond("DIAMONDS LOOSE DI. RA 15", 5000, 20000, 5312.5, 28750);
    diamond("DIAMONDS LOOSE DI. RA 20", 20000, 25000, 21250, 35937.5);
    diamond("DIAMONDS LOOSE DI. RA 25", 25000, 30000, 26562.5, 43125);
    diamond("DIAMONDS LOOSE DI. RA 30", 30000, 35000, 31875, 50312.5);
    diamond("DIAMONDS LOOSE DI. RA 40", 40000, 45000, 42500, 64687.5);
    diamond("DIAMONDS LOOSE DI. RA 50", 50000, 60000, 53125, 86250);
    diamond("DIAMONDS LOOSE DI. RA 60", 60000, 70000, 63750, 100625);
    diamond("DIAMONDS LOOSE DI. RA 70", 70000, 80000, 74375, 115000);
    diamond("DIAMONDS LOOSE DI. RA 80", 80000, 90000, 85000, 129375);
    diamond("DIAMONDS LOOSE DI. RA 90", 90000, 100000, 95625, 143750);
    diamond("DIAMONDS LOOSE DI. RA 100", 100000, 110000, 106250, 158125);
    diamond("DIAMONDS LOOSE DI. RA 110", 110000, 120000, 116875, 172500);
    diamond("DIAMONDS LOOSE DI. RA 120", 120000, 130000, 127500, 186875);
    diamond("DIAMONDS LOOSE DI. RA 130", 130000, 140000, 138125, 201250);
    diamond("DIAMONDS LOOSE DI. RA 140", 140000, 150000, 148750, 215625);
    diamond("DIAMONDS LOOSE DI. RA 150", 150000, 160000, 159375, 230000);
    diamond("DIAMONDS LOOSE DI. RA 160", 160000, 170000, 170000, 244375);
    diamond("DIAMONDS LOOSE DI. RA 170", 170000, 180000, 180625, 258750);
    diamond("DIAMONDS LOOSE DI. RA 180", 180000, 190000, 191250, 273125);
    diamond("DIAMONDS LOOSE DI. RA 190", 190000, 200000, 201875, 287500);

    // ------------------------------------------------------------
    // DIAMONDS LOOSE - DI. SD
    // ------------------------------------------------------------

    diamond("DIAMONDS LOOSE DI. SD 200", 200000, 225000, 212500, 323437.5);
    diamond("DIAMONDS LOOSE DI. SD 225", 225000, 250000, 239062.5, 359375);
    diamond("DIAMONDS LOOSE DI. SD 250", 250000, 275000, 265625, 395312.5);
    diamond("DIAMONDS LOOSE DI. SD 275", 275000, 300000, 292187.5, 431250);

    minOnly(
        "DIAMOND/POLKI",
        "DIAMONDS LOOSE SD DI. MIX",
        300000
    );

    // ------------------------------------------------------------
    // SD DI.
    // ------------------------------------------------------------

    diamond("SD DI. 200", 200000, 225000, 212500, 323437.5);
    diamond("SD DI. 225", 225000, 250000, 239062.5, 359375);
    diamond("SD DI. 250", 250000, 275000, 265625, 395312.5);
    diamond("SD DI. 275", 275000, 300000, 292187.5, 431250);

    minOnly(
        "DIAMOND/POLKI",
        "SD DI. MIX",
        300000
    );

    // ------------------------------------------------------------
    // OTHER DIAMOND / POLKI
    // ------------------------------------------------------------

    diamond("CHAKRI", 1500, 1500, 1593.75, 2156.25);

    diamond(
        "CUSTOMER FLAT POLKI",
        0,
        1,
        0,
        1.44
    );

    // ------------------------------------------------------------
    // FLAT POLKI - FP
    // ------------------------------------------------------------

    diamond("FLAT POLKI FP 1", 5500, 5500, 5843.75, 7906.25);
    diamond("FLAT POLKI FP 2", 7500, 7500, 7968.75, 10781.25);
    diamond("FLAT POLKI FP 3", 10000, 10000, 10625, 14375);
    diamond("FLAT POLKI FP 4", 11000, 11000, 11687.5, 15812.5);
    diamond("FLAT POLKI FP 5", 14000, 14000, 14875, 20125);
    diamond("FLAT POLKI FP 6", 16500, 16500, 17531.25, 23718.75);
    diamond("FLAT POLKI FP 7", 20000, 20000, 21250, 28750);
    diamond("FLAT POLKI FP 8", 22000, 22000, 23375, 31625);
    diamond("FLAT POLKI FP 9", 25000, 25000, 26562.5, 35937.5);
    diamond("FLAT POLKI FP 10", 30000, 30000, 31875, 43125);
    diamond("FLAT POLKI FP 11", 32000, 32000, 34000, 46000);
    diamond("FLAT POLKI FP 12", 33000, 33000, 35062.5, 47437.5);
    diamond("FLAT POLKI FP 13", 35000, 35000, 37187.5, 50312.5);
    diamond("FLAT POLKI FP 14", 36000, 36000, 38250, 51750);
    diamond("FLAT POLKI FP 15", 39000, 39000, 41437.5, 56062.5);
    diamond("FLAT POLKI FP 16", 43000, 43000, 45687.5, 61812.5);
    diamond("FLAT POLKI FP 17", 50000, 50000, 53125, 71875);
    diamond("FLAT POLKI FP 18", 66000, 66000, 70125, 94875);
    diamond("FLAT POLKI FP 19", 70000, 70000, 74375, 100625);
    diamond("FLAT POLKI FP 20", 75000, 75000, 79687.5, 107812.5);

    // ------------------------------------------------------------
    // FLAT POLKI LOOSE - FP
    // ------------------------------------------------------------

    diamond("FLAT POLKI LOOSE FP 1", 5500, 5500, 5843.75, 7906.25);
    diamond("FLAT POLKI LOOSE FP 4", 11000, 11000, 11687.5, 15812.5);
    diamond("FLAT POLKI LOOSE FP 5", 14000, 14000, 14875, 20125);
    diamond("FLAT POLKI LOOSE FP 6", 16500, 16500, 17531.25, 23718.75);
    diamond("FLAT POLKI LOOSE FP 9", 25000, 25000, 26562.5, 35937.5);
    diamond("FLAT POLKI LOOSE FP 13", 35000, 35000, 37187.5, 50312.5);

    // ------------------------------------------------------------
    // POLKI A / B / C / D
    // ------------------------------------------------------------

    diamond("POLKI A", 2500, 2500, 2656.25, 3593.75);
    diamond("POLKI B", 4000, 4000, 4250, 5750);
    diamond("POLKI C", 6000, 6000, 6375, 8625);
    diamond("POLKI D", 8000, 8000, 8500, 11500);

    // ============================================================
    // GEMSTONES
    // ============================================================

    // ------------------------------------------------------------
    // Precious Stones - JOS
    // ------------------------------------------------------------

    gemstoneSlabs("Precious Stones JOS", [
        50,
        100,
        150,
        200,
        250,
        300,
        350,
        400,
        450,
        500,
        550,
        600,
        650,
        700,
        750,
        800,
        850,
        900,
        950,
        1000,
        1100,
        1200,
        1300,
        1400,
        1500,
        1600,
        1700,
        1800,
        1900,
        2000,
        2100,
        2200,
        2300,
        2400,
        2500,
        2600,
        2700,
        2800,
        2900,
        3000,
        3100,
        3200,
        3300,
        3400,
        3500,
        3600,
        3700,
        4000,
        4200,
        4400,
        4500,
        4800,
        4900,
        5000,
        5500,
        5600,
        6000,
        6500,
        7000,
        7500,
        8000,
        8500,
        10000,
        11000,
        12000,
        14000,
        16000,
        17000,
        17500,
        20000,
        25000,
        38500,
        45000,
        49000,
        66000
    ]);

    // ------------------------------------------------------------
    // Precious Stones Loose - JOS
    // ------------------------------------------------------------

    gemstoneSlabs("Precious Stones Loose JOS", [
        100,
        150,
        200,
        250,
        400,
        600,
        1100,
        1200,
        1800,
        2000,
        2800,
        3000,
        3600,
        4700,
        5600,
        7000
    ]);

    // ------------------------------------------------------------
    // Semi Precious - JSP
    // ------------------------------------------------------------

    gemstoneSlabs("Semi Precious JSP", [
        50,
        100,
        150,
        200,
        250,
        300,
        350,
        400,
        450,
        500,
        550,
        600,
        700,
        750,
        800,
        850,
        900,
        1000,
        1100,
        1200,
        1300,
        1400,
        1600,
        2500
    ]);

    // ------------------------------------------------------------
    // Synthetic - JSY
    // ------------------------------------------------------------

    gemstoneSlabs("Synthetic JSY", [
        100,
        150,
        300
    ]);

    // ------------------------------------------------------------
    // Customer Stones
    // ------------------------------------------------------------

    add(
        "CUSTOMER PRODUCT",
        "Customer Stones",
        null,
        null,
        null,
        null,
        "no base rate; missing unit"
    );

    // ------------------------------------------------------------
    // Emeralds - JEM
    // ------------------------------------------------------------

    gemstoneSlabs("Emeralds JEM", [
        50,
        100,
        150,
        200,
        250,
        300,
        350,
        400,
        450,
        500,
        550,
        600,
        650,
        700,
        750,
        800,
        850,
        900,
        950,
        1000,
        1100,
        1200,
        1300,
        1400,
        1500,
        1600,
        1700,
        1800,
        1900,
        2000,
        2100,
        2200,
        2300,
        2400,
        2500,
        2600,
        2700,
        2800,
        3000,
        3100,
        3200,
        3300,
        3400,
        3500,
        3600,
        3700,
        3800,
        3900,
        4000,
        4100,
        4200,
        4300,
        4400,
        4500,
        4600,
        4700,
        4800,
        4900,
        5000,
        5200,
        5300,
        5600,
        5800,
        5900,
        6000,
        6500,
        6700,
        6800,
        7000,
        7500,
        7800,
        8000,
        8500,
        9000,
        9500,
        10000,
        10500,
        11500,
        12000,
        12500,
        13000,
        14000,
        14500,
        15000,
        18500,
        24000,
        25000,
        30000,
        40000,
        58000
    ]);

    // ------------------------------------------------------------
    // Emeralds Loose - JEM
    // ------------------------------------------------------------

    gemstoneSlabs("Emeralds JEM Loose", [
        22000
    ]);

    add(
        "GEMSTONE",
        "Emeralds JEM Mix",
        null,
        null,
        null,
        null,
        "no numeric slab; rate check"
    );

    add(
        "CUSTOMER PRODUCT",
        "Customer Emeralds",
        null,
        null,
        null,
        null,
        "no base rate; missing unit"
    );

    // ------------------------------------------------------------
    // Pearls - JPS
    // ------------------------------------------------------------

    gemstoneSlabs("Pearls JPS", [
        50,
        100,
        150,
        200,
        250,
        300,
        350,
        400,
        450,
        500,
        550,
        600,
        700,
        800,
        850,
        900,
        1000,
        1100,
        1200,
        1300,
        1400,
        1500,
        1600,
        1700,
        1800,
        1900,
        2000,
        2100,
        2200,
        2400,
        2500,
        2800,
        2900,
        3500,
        4000,
        4200,
        5000,
        8400,
        33000
    ]);

    add(
        "CUSTOMER PRODUCT",
        "Customer Pearls",
        null,
        null,
        null,
        null,
        "no base rate; missing unit"
    );

    // ------------------------------------------------------------
    // Rubies - JRU
    // ------------------------------------------------------------

    gemstoneSlabs("Rubies JRU", [
        50,
        100,
        150,
        200,
        250,
        300,
        350,
        400,
        450,
        500,
        550,
        600,
        650,
        700,
        750,
        800,
        850,
        900,
        1000,
        1100,
        1200,
        1300,
        1400,
        1500,
        1600,
        1700,
        1800,
        1900,
        2000,
        2100,
        2200,
        2300,
        2400,
        2500,
        2700,
        2800,
        2900,
        3000,
        3100,
        3200,
        3300,
        3400,
        3500,
        3600,
        3700,
        3800,
        3900,
        4000,
        4100,
        4200,
        4300,
        4400,
        4500,
        4700,
        4800,
        5000,
        5100,
        5300,
        5400,
        5500,
        6000,
        6300,
        6600,
        7000,
        7700,
        8400,
        10000,
        11200,
        14500,
        20000
    ]);

    // ------------------------------------------------------------
    // Rubies Loose - JRU
    // ------------------------------------------------------------

    gemstoneSlabs("Rubies JRU Loose", [
        33500
    ]);

    add(
        "GEMSTONE",
        "Rubies JRU Mix",
        null,
        null,
        null,
        null,
        "no numeric slab; rate check"
    );

    add(
        "CUSTOMER PRODUCT",
        "Customer Rubies",
        null,
        null,
        null,
        null,
        "no base rate; missing unit"
    );

    // ============================================================
    // SPECIAL
    // ============================================================

    fixed(
        "SPECIAL",
        "0-1 BLACK BEADS",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 DORI",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 KUNDAN",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 LAC",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 NAIL",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 WAX",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 WAX DORI ETC",
        0,
        1,
        "fixed allowed range"
    );

    fixed(
        "SPECIAL",
        "0-1 WAX, DORI ETC",
        0,
        1,
        "fixed allowed range"
    );

    // ============================================================
    // PUBLIC DATA
    // ============================================================

    /*
     * Expose the data globally so script.js can use it.
     */
    global.RATES_DATA = RATES;

    /*
     * Useful metadata for the UI.
     */
    global.RATES_META = {
        source: "app/engines/sales_engine/config",
        generated: "2026-08-06 10:49:06",
        description: "Sales Audit Base Rates and Allowed Unit-Rate Ranges",
        totalRows: RATES.length
    };

})(window);