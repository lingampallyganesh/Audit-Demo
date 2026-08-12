document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
       ===================================================== */

    const sidebar =
        document.getElementById("sidebar");

    const sidebarToggle =
        document.getElementById("sidebarToggle");

    const mobileMenuButton =
        document.getElementById("mobileMenuButton");

    const headerTitle =
        document.getElementById("headerTitle");

    const auditPage =
        document.getElementById("auditPage");

    const ratesPage =
        document.getElementById("ratesPage");

    const dashboardPage =
        document.getElementById("dashboardPage");

    const auditTypeSelect =
        document.getElementById("auditTypeSelect");

    const openRatesButton =
        document.getElementById("openRatesButton");

    const backToAuditButton =
        document.getElementById("backToAuditButton");

    const runValidationButton =
        document.getElementById("runValidationButton");

    const summarySection =
        document.getElementById("summarySection");

    const dropZone =
        document.getElementById("dropZone");

    const fileInput =
        document.getElementById("fileInput");

    const browseButton =
        document.getElementById("browseButton");

    const selectedFile =
        document.getElementById("selectedFile");

    const saveRatesBtn =
        document.getElementById("saveRatesBtn");

    const reloadRatesBtn =
        document.getElementById("reloadRatesBtn");

    const lastSavedText =
        document.getElementById("lastSavedText");

    const themeButton =
        document.getElementById("themeButton");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");

    const ratesTableBody =
        document.getElementById("ratesTableBody");

    const ratesPageTitle =
        document.getElementById("ratesPageTitle");

    const ratesPageDescription =
        document.getElementById("ratesPageDescription");

    const rateCount =
        document.getElementById("rateCount");

    const rateMessageTitle =
        document.getElementById("rateMessageTitle");

    const selectedAuditTitle =
        document.getElementById("selectedAuditTitle");

    const selectedAuditDescription =
        document.getElementById("selectedAuditDescription");

    const analyticsAudit =
        document.getElementById("analyticsAudit");

    const lastValidation =
        document.getElementById("lastValidation");


    /* =====================================================
       AUDIT CONFIGURATION
       ===================================================== */

    const auditConfigurations = {

        goldSilver: {

            title: "Gold & Silver Rates",

            shortTitle: "Gold and Silver",

            description:
                "Configure gold and silver product rate ranges.",

            pageDescription:
                "Enter min and max unit rates for gold and silver products. Sales audit compares invoice unit rate after applying the configured range.",

            message:
                "Gold & silver rates",

            products: [

                {
                    name: "Gold Ornaments 14K",
                    min: 8740,
                    max: 10000
                },

                {
                    name: "Gold Ornaments 18K",
                    min: 11800,
                    max: 12000
                },

                {
                    name: "Customer Gold Ornaments 18K",
                    min: 11800,
                    max: 12000
                },

                {
                    name: "Customer Gold Ornaments 22K",
                    min: 14500,
                    max: 15000
                },

                {
                    name: "Gold Ornaments 22K",
                    min: 14500,
                    max: 15000
                },

                {
                    name: "Gold Ornaments Jadau",
                    min: 14500,
                    max: 14999
                },

                {
                    name: "Standard Gold 24K",
                    min: 15700,
                    max: 16000
                },

                {
                    name: "Silver articles",
                    min: 170,
                    max: 200
                }

            ]

        },


        diamondPolki: {

            title: "Diamond & Polki",

            shortTitle: "Diamond and Polki",

            description:
                "Configure rate ranges for diamond and Polki products.",

            pageDescription:
                "Enter the minimum and maximum allowed rates for Diamond and Polki products.",

            message:
                "Diamond & Polki rates",

            products: [

                {
                    name: "Diamond",
                    min: "",
                    max: ""
                },

                {
                    name: "Polki",
                    min: "",
                    max: ""
                }

            ]

        },


        gemstones: {

            title: "Gemstones",

            shortTitle: "Gemstones",

            description:
                "Configure rate ranges for gemstone products.",

            pageDescription:
                "Enter the minimum and maximum allowed rates for gemstone products.",

            message:
                "Gemstone rates",

            products: [

                {
                    name: "Gemstones",
                    min: "",
                    max: ""
                }

            ]

        },


        customerProducts: {

            title: "Customer Products",

            shortTitle: "Customer Products",

            description:
                "Configure rate ranges for customer-specific products.",

            pageDescription:
                "Enter the minimum and maximum allowed rates for customer products.",

            message:
                "Customer product rates",

            products: [

                {
                    name: "Customer Product",
                    min: "",
                    max: ""
                }

            ]

        },


        special: {

            title: "Special",

            shortTitle: "Special",

            description:
                "Configure rate ranges for special products.",

            pageDescription:
                "Enter the minimum and maximum allowed rates for special products.",

            message:
                "Special rates",

            products: [

                {
                    name: "Special Product",
                    min: "",
                    max: ""
                }

            ]

        }

    };


    /* =====================================================
       STORAGE
       ===================================================== */

    const STORAGE_PREFIX =
        "haa_audit_rates_";

    const TIME_PREFIX =
        "haa_audit_rates_time_";


    /* =====================================================
       CURRENT AUDIT
       ===================================================== */

    let currentAudit =
        localStorage.getItem(
            "haa_current_audit"
        ) || "goldSilver";


    /* =====================================================
       PAGE NAVIGATION
       ===================================================== */

    function showPage(pageName) {

        if (auditPage) {
            auditPage.classList.add("hidden");
        }

        if (ratesPage) {
            ratesPage.classList.add("hidden");
        }

        if (dashboardPage) {
            dashboardPage.classList.add("hidden");
        }


        if (pageName === "audit") {

            if (auditPage) {
                auditPage.classList.remove("hidden");
            }

            if (headerTitle) {
                headerTitle.textContent =
                    "Rate and Ledger Audit";
            }

        }


        else if (pageName === "rates") {

            if (ratesPage) {
                ratesPage.classList.remove("hidden");
            }

            openRatePage(currentAudit);

        }


        else if (pageName === "dashboard") {

            if (dashboardPage) {
                dashboardPage.classList.remove("hidden");
            }

            if (headerTitle) {
                headerTitle.textContent =
                    "Dashboard";
            }

        }


        if (sidebar) {
            sidebar.classList.remove(
                "mobile-open"
            );
        }

        updateSidebarActive(
            pageName
        );

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    function updateSidebarActive(pageName) {

        document
            .querySelectorAll(
                ".nav-item.active, .nav-subitem.active"
            )
            .forEach(item => {
                item.classList.remove(
                    "active"
                );
            });

        document
            .querySelectorAll(
                ".nav-section.active-section"
            )
            .forEach(section => {
                section.classList.remove(
                    "active-section"
                );
            });

        const targetItem =
            document.querySelector(
                `[data-page="${pageName}"]`
            );

        if (targetItem) {
            targetItem.classList.add(
                "active"
            );

            const parentSection =
                targetItem.closest(
                    ".nav-group"
                );

            if (parentSection) {
                const sectionHeading =
                    parentSection.querySelector(
                        ".nav-section"
                    );

                if (sectionHeading) {
                    sectionHeading.classList.add(
                        "active-section"
                    );
                }
            }
        }

        document.querySelectorAll(
            ".nav-group"
        ).forEach(group => {
            const activeChild =
                group.querySelector(
                    ".nav-subitem.active"
                );

            if (activeChild) {
                group.classList.add(
                    "expanded"
                );

                const sectionHeading =
                    group.querySelector(
                        ".nav-section"
                    );

                if (sectionHeading) {
                    sectionHeading.classList.add(
                        "active-section"
                    );
                }
            }
        });

    }

    function initSidebarSections() {
        document
            .querySelectorAll(
                ".nav-group"
            )
            .forEach(group => {
                const section =
                    group.querySelector(
                        ".nav-section"
                    );

                const submenu =
                    group.querySelector(
                        ".submenu"
                    );

                if (!section || !submenu) {
                    return;
                }

                section.addEventListener(
                    "click",
                    () => {
                        group.classList.toggle(
                            "expanded"
                        );
                    }
                );

                if (
                    group.querySelector(
                        ".nav-subitem.active"
                    )
                ) {
                    group.classList.add(
                        "expanded"
                    );
                }
            });
    }


    /* =====================================================
       OPEN RATE PAGE
       ===================================================== */

    function openRatePage(auditType) {

        if (!auditConfigurations[auditType]) {

            return;

        }


        currentAudit =
            auditType;


        localStorage.setItem(
            "haa_current_audit",
            auditType
        );


        const config =
            auditConfigurations[auditType];


        if (headerTitle) {
            headerTitle.textContent =
                config.title;
        }


        if (ratesPageTitle) {
            ratesPageTitle.textContent =
                config.title;
        }


        if (ratesPageDescription) {
            ratesPageDescription.textContent =
                config.pageDescription;
        }


        if (rateMessageTitle) {
            rateMessageTitle.textContent =
                config.message;
        }


        loadRates(auditType);

    }


    /* =====================================================
       AUDIT DROPDOWN
       ===================================================== */

    if (auditTypeSelect) {

        auditTypeSelect.value = "";

        updateSelectedAudit(
            ""
        );


        auditTypeSelect.addEventListener(
            "change",
            () => {

                const selected =
                    auditTypeSelect.value;


                if (!selected) {

                    if (selectedAuditTitle) {
                        selectedAuditTitle.textContent =
                            "No audit selected";
                    }

                    if (selectedAuditDescription) {
                        selectedAuditDescription.textContent =
                            "Select an audit above to configure its price rules.";
                    }

                    if (analyticsAudit) {
                        analyticsAudit.textContent =
                            "None";
                    }

                    return;

                }

                const auditPageUrls = {
                    goldSilver: "gold-silver.html",
                    diamondPolki: "diamonds-polki.html",
                    gemstones: "gemstones.html",
                    customerProducts: "customer-products.html",
                    special: "special.html"
                };

                const targetUrl = auditPageUrls[selected];
                if (targetUrl) {
                    window.location.href = targetUrl;
                    return;
                }


                updateSelectedAudit(
                    selected
                );


                openRatePage(
                    selected
                );


                ratesPage.classList.remove(
                    "hidden"
                );

                auditPage.classList.add(
                    "hidden"
                );

            }
        );

    }


    /* =====================================================
       UPDATE SELECTED AUDIT
       ===================================================== */

    function updateSelectedAudit(auditType) {

        const config =
            auditConfigurations[auditType];


        if (!config) {

            return;

        }


        if (selectedAuditTitle) {
            selectedAuditTitle.textContent =
                config.shortTitle;
        }

        if (selectedAuditDescription) {
            selectedAuditDescription.textContent =
                config.description;
        }

        if (analyticsAudit) {
            analyticsAudit.textContent =
                config.shortTitle;
        }

    }


    /* =====================================================
       OPEN RATES BUTTON
       ===================================================== */

    if (openRatesButton) {

        openRatesButton.addEventListener(
            "click",
            () => {

                openRatePage(
                    currentAudit
                );

                showPage("rates");

            }
        );

    }


    /* =====================================================
       GOLD/SILVER SIDEBAR
       ===================================================== */

    document
        .querySelectorAll(
            '[data-page="rates"]'
        )
        .forEach(item => {

            item.addEventListener(
                "click",
                event => {

                    event.preventDefault();


                    const audit =
                        item.dataset.audit ||
                        "goldSilver";


                    currentAudit =
                        audit;


                    if (auditTypeSelect) {

                        auditTypeSelect.value =
                            audit;

                    }


                    updateSelectedAudit(
                        audit
                    );


                    showPage(
                        "rates"
                    );

                }
            );

        });


    /* =====================================================
       BACK TO AUDIT
       ===================================================== */

    if (backToAuditButton) {

        backToAuditButton.addEventListener(
            "click",
            () => {

                showPage("audit");

            }
        );

    }


    /* =====================================================
       DASHBOARD
       ===================================================== */

    document
        .querySelectorAll(
            '[data-page="dashboard"]'
        )
        .forEach(item => {

            item.addEventListener(
                "click",
                event => {

                    event.preventDefault();

                    showPage(
                        "dashboard"
                    );

                }
            );

        });

    document
        .querySelectorAll(
            '[data-page="audit"]'
        )
        .forEach(item => {

            item.addEventListener(
                "click",
                event => {

                    event.preventDefault();

                    showPage(
                        "audit"
                    );

                }
            );

        });


    /* =====================================================
       SIDEBAR COLLAPSE
       ===================================================== */

    if (sidebarToggle) {

        sidebarToggle.addEventListener(
            "click",
            () => {

                sidebar.classList.toggle(
                    "collapsed"
                );

            }
        );

    }


    /* =====================================================
       MOBILE SIDEBAR
       ===================================================== */

    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            () => {

                sidebar.classList.toggle(
                    "mobile-open"
                );

            }
        );

    }


    /* =====================================================
       FILE BROWSER
       ===================================================== */

    if (browseButton) {

        browseButton.addEventListener(
            "click",
            () => {

                if (fileInput) {
                    fileInput.click();
                }

            }
        );

    }


    /* =====================================================
       FILE SELECTION
       ===================================================== */

    if (fileInput) {

        fileInput.addEventListener(
            "change",
            () => {

                if (
                    fileInput.files &&
                    fileInput.files.length > 0
                ) {

                    handleSelectedFile(
                        fileInput.files[0]
                    );

                }

            }
        );

    }


    function handleSelectedFile(file) {

        const validExtensions = [
            ".xls",
            ".xlsx",
            ".xlsm"
        ];


        const fileName =
            file.name.toLowerCase();


        const valid =
            validExtensions.some(
                extension =>
                    fileName.endsWith(extension)
            );


        if (!valid) {

            showToast(
                "Please select an Excel file.",
                "!"
            );

            if (fileInput) {
                fileInput.value = "";
            }

            return;

        }


        if (selectedFile) {
            selectedFile.textContent =
                `Selected: ${file.name}`;

            selectedFile.style.color =
                "#059669";

            selectedFile.style.fontWeight =
                "600";
        }

    }


    /* =====================================================
       DRAG AND DROP
       ===================================================== */

    if (dropZone) {

        [
            "dragenter",
            "dragover",
            "dragleave",
            "drop"
        ].forEach(eventName => {

            dropZone.addEventListener(
                eventName,
                preventDefaults,
                false
            );

        });

    }


    function preventDefaults(event) {

        event.preventDefault();

        event.stopPropagation();

    }


    if (dropZone) {

        [
            "dragenter",
            "dragover"
        ].forEach(eventName => {

            dropZone.addEventListener(
                eventName,
                () => {

                    dropZone.classList.add(
                        "dragover"
                    );

                }
            );

        });


        [
            "dragleave",
            "drop"
        ].forEach(eventName => {

            dropZone.addEventListener(
                eventName,
                () => {

                    dropZone.classList.remove(
                        "dragover"
                    );

                }
            );

        });


        dropZone.addEventListener(
            "drop",
            event => {

                const files =
                    event.dataTransfer.files;


                if (files.length > 0) {

                    handleSelectedFile(
                        files[0]
                    );


                    try {

                        const dataTransfer =
                            new DataTransfer();


                        dataTransfer.items.add(
                            files[0]
                        );


                        if (fileInput) {
                            fileInput.files =
                                dataTransfer.files;
                        }

                    }

                    catch (error) {

                        console.log(
                            "DataTransfer not supported."
                        );

                    }

                }

            }
        );

    }

    /* =====================================================
       RUN VALIDATION
       ===================================================== */

    if (runValidationButton) {

        runValidationButton.addEventListener(
            "click",
            () => {

                if (!auditTypeSelect || !auditTypeSelect.value) {

                    showToast(
                        "Please select an audit type first.",
                        "!"
                    );

                    return;

                }


                if (
                    !fileInput ||
                    !fileInput.files ||
                    fileInput.files.length === 0
                ) {

                    showToast(
                        "Please upload an Excel ledger first.",
                        "!"
                    );

                    return;

                }


                const originalText =
                    runValidationButton.innerHTML;


                runValidationButton.innerHTML =
                    "◌ &nbsp; Validating...";


                runValidationButton.disabled =
                    true;


                runValidationButton.style.opacity =
                    "0.7";


                setTimeout(
                    () => {

                        summarySection
                            .classList
                            .remove("hidden");


                        runValidationButton.innerHTML =
                            "✓ &nbsp; Validation complete";


                        runValidationButton.style.opacity =
                            "1";


                        lastValidation.textContent =
                            "Completed";


                        showToast(
                            `${auditConfigurations[currentAudit].shortTitle} validation completed successfully.`
                        );


                        setTimeout(
                            () => {

                                runValidationButton.innerHTML =
                                    originalText;

                                runValidationButton.disabled =
                                    false;

                            },
                            2000
                        );

                    },
                    1800
                );

            }
        );

    }


    /* =====================================================
       CREATE RATE TABLE
       ===================================================== */

    function renderRateTable(auditType) {

        const config =
            auditConfigurations[auditType];


        if (!config) {

            return;

        }


        ratesTableBody.innerHTML =
            "";


        config.products.forEach(
            (product, index) => {

                const row =
                    document.createElement("tr");


                row.innerHTML = `

                    <td>
                        ${escapeHtml(product.name)}
                    </td>

                    <td>

                        <input
                            type="number"
                            class="rate-input"
                            data-index="${index}"
                            data-type="min"
                            placeholder="Enter min"
                        >

                    </td>

                    <td>

                        <input
                            type="number"
                            class="rate-input"
                            data-index="${index}"
                            data-type="max"
                            placeholder="Enter max"
                        >

                    </td>

                `;


                ratesTableBody.appendChild(
                    row
                );

            }
        );


        rateCount.textContent =
            `${config.products.length} product${config.products.length !== 1 ? "s" : ""}`;

    }


    /* =====================================================
       ESCAPE HTML
       ===================================================== */

    function escapeHtml(value) {

        return String(value)
            .replace(
                /[&<>"']/g,
                character => {

                    const entities = {

                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#039;"

                    };


                    return entities[
                        character
                    ];

                }
            );

    }


    /* =====================================================
       GET CURRENT RATES
       ===================================================== */

    function getCurrentRates() {

        const config =
            auditConfigurations[currentAudit];


        const inputs =
            ratesTableBody.querySelectorAll(
                ".rate-input"
            );


        const rates =
            [];


        config.products.forEach(
            product => {

                rates.push({

                    name:
                        product.name,

                    min: "",

                    max: ""

                });

            }
        );


        inputs.forEach(input => {

            const index =
                Number(
                    input.dataset.index
                );


            const type =
                input.dataset.type;


            rates[index][type] =
                input.value;

        });


        return rates;

    }


    /* =====================================================
       APPLY RATES
       ===================================================== */

    function applyRates(rates) {

        renderRateTable(
            currentAudit
        );


        const inputs =
            ratesTableBody.querySelectorAll(
                ".rate-input"
            );


        rates.forEach(
            (rate, index) => {

                inputs.forEach(input => {

                    const inputIndex =
                        Number(
                            input.dataset.index
                        );


                    if (
                        inputIndex === index
                    ) {

                        const type =
                            input.dataset.type;


                        input.value =
                            rate[type] ?? "";

                    }

                });

            }
        );

    }


    /* =====================================================
       SAVE RATES
       ===================================================== */

    function saveRates() {

        const rates =
            getCurrentRates();


        let hasError =
            false;


        for (
            const rate of rates
        ) {

            /*
             * Empty values are allowed for
             * categories whose actual prices
             * have not yet been provided.
             */

            if (
                rate.min !== "" &&
                rate.max !== ""
            ) {

                const min =
                    Number(rate.min);

                const max =
                    Number(rate.max);


                if (
                    min < 0 ||
                    max < 0 ||
                    min > max
                ) {

                    hasError =
                        true;

                }

            }

        }


        if (hasError) {

            showToast(
                "Please check the Min and Max values.",
                "!"
            );

            return;

        }


        const storageKey =
            STORAGE_PREFIX +
            currentAudit;


        const timeKey =
            TIME_PREFIX +
            currentAudit;


        localStorage.setItem(
            storageKey,
            JSON.stringify(rates)
        );


        const now =
            new Date();


        const formattedDate =
            now.toLocaleString(
                "en-IN",
                {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );


        localStorage.setItem(
            timeKey,
            formattedDate
        );


        lastSavedText.textContent =
            formattedDate;


        saveRatesBtn
            .classList
            .add(
                "save-success-animation"
            );


        const originalHTML =
            saveRatesBtn.innerHTML;


        saveRatesBtn.innerHTML =
            "✓ &nbsp; Saved";


        showToast(
            `${auditConfigurations[currentAudit].shortTitle} rates saved successfully.`
        );


        /*
         * IMPORTANT:
         * After saving, return to
         * Upload & Validate.
         */

        setTimeout(
            () => {

                saveRatesBtn.innerHTML =
                    originalHTML;


                saveRatesBtn
                    .classList
                    .remove(
                        "save-success-animation"
                    );


                /*
                 * Return to upload page
                 */

                showPage(
                    "audit"
                );


                /*
                 * Keep dropdown selected
                 */

                if (auditTypeSelect) {

                    auditTypeSelect.value =
                        currentAudit;

                }


                updateSelectedAudit(
                    currentAudit
                );

            },
            700
        );

    }


    /* =====================================================
       LOAD RATES
       ===================================================== */

    function loadRates(auditType) {

        currentAudit =
            auditType;


        const config =
            auditConfigurations[auditType];


        if (!config) {

            return;

        }


        const storageKey =
            STORAGE_PREFIX +
            auditType;


        const timeKey =
            TIME_PREFIX +
            auditType;


        const savedRates =
            localStorage.getItem(
                storageKey
            );


        if (!savedRates) {

            applyRates(
                config.products
            );


            if (lastSavedText) {
            lastSavedText.textContent =
                "Not saved yet";
        }


            return;

        }


        try {

            const rates =
                JSON.parse(
                    savedRates
                );


            applyRates(
                rates
            );


            const savedTime =
                localStorage.getItem(
                    timeKey
                );


if (savedTime && lastSavedText) {

                lastSavedText.textContent =
                    savedTime;

            }

        }

        catch (error) {

            console.error(
                "Unable to load rates:",
                error
            );


            applyRates(
                config.products
            );


            if (lastSavedText) {
                lastSavedText.textContent =
                    "Not saved yet";
            }

        }

    }


    /* =====================================================
       RELOAD
       ===================================================== */

    if (reloadRatesBtn) {

        reloadRatesBtn.addEventListener(
            "click",
            () => {

                loadRates(
                    currentAudit
                );


                showToast(
                    `${auditConfigurations[currentAudit].shortTitle} rates reloaded.`
                );

            }
        );

    }


    /* =====================================================
       SAVE
       ===================================================== */

    if (saveRatesBtn) {

        saveRatesBtn.addEventListener(
            "click",
            saveRates
        );

    }


    /* =====================================================
       TOAST
       ===================================================== */

    let toastTimer;


    function showToast(
        message,
        icon = "✓"
    ) {

        if (!toast) {

            return;

        }


        toastMessage.textContent =
            message;


        document.getElementById(
            "toastIcon"
        ).textContent =
            icon;


        toast.classList.add(
            "show"
        );


        clearTimeout(
            toastTimer
        );


        toastTimer =
            setTimeout(
                () => {

                    toast.classList.remove(
                        "show"
                    );

                },
                3000
            );

    }


    /* =====================================================
       THEME
       ===================================================== */

    function persistTheme(theme) {

        localStorage.setItem(
            "haa_theme",
            theme
        );

        const savedSegments = window.name
            .split(";")
            .filter(Boolean)
            .filter(segment =>
                !segment.startsWith(
                    "haa_theme="
                )
            );

        savedSegments.push(
            `haa_theme=${theme}`
        );

        window.name =
            savedSegments.join(";");

    }

    if (themeButton) {

        themeButton.addEventListener(
            "click",
            () => {

                const isDark =
                    document.body.classList.toggle(
                        "dark-mode"
                    );

                persistTheme(
                    isDark
                        ? "dark"
                        : "light"
                );

            }
        );

    }


    /* =====================================================
       RESTORE THEME
       ===================================================== */

    const savedThemeFromWindowName =
        window.name
            .split(";")
            .find(
                segment =>
                    segment.startsWith(
                        "haa_theme="
                    )
            );

    const savedTheme =
        localStorage.getItem(
            "haa_theme"
        ) ||
        (savedThemeFromWindowName
            ? savedThemeFromWindowName
                .split("=")[1]
            : null);


    if (savedTheme === "dark") {

        document.body.classList.add(
            "dark-mode"
        );

    }


    /* =====================================================
       INITIAL LOAD
       ===================================================== */

    updateSelectedAudit("");


    if (auditTypeSelect) {

        auditTypeSelect.value = "";

    }

    initSidebarSections();


    showPage(
        "audit"
    );

});