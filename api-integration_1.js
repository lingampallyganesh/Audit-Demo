document.addEventListener("DOMContentLoaded", () => {
    const apiBase = window.location.port === "8000"
        ? "/api/v1"
        : "http://127.0.0.1:8000/api/v1";

    const auditTypeSelect = document.getElementById("auditTypeSelect");
    const runValidationButton = document.getElementById("runValidationButton");
    const fileInput = document.getElementById("fileInput");
    const summarySection = document.getElementById("summarySection");
    const lastValidation = document.getElementById("lastValidation");
    const selectedAuditTitle = document.getElementById("selectedAuditTitle");
    const selectedAuditDescription = document.getElementById("selectedAuditDescription");
    const analyticsAudit = document.getElementById("analyticsAudit");
    const validationStatusText = document.getElementById("validationStatusText");
    const totalRowsMetric = document.getElementById("totalRowsMetric");
    const errorRowsMetric = document.getElementById("errorRowsMetric");
    const salesLedgerMismatchMetric = document.getElementById("salesLedgerMismatchMetric");
    const rangeDeviationMetric = document.getElementById("rangeDeviationMetric");
    const invalidUomMetric = document.getElementById("invalidUomMetric");
    const complianceMetric = document.getElementById("complianceMetric");
    const exceptionTableBody = document.getElementById("exceptionTableBody");
    const exportExcelButton = document.getElementById("exportExcelButton");
    const exportCsvButton = document.getElementById("exportCsvButton");
    const exportPdfButton = document.getElementById("exportPdfButton");
    const resultControls = document.getElementById("resultControls");
    const previousRowsButton = document.getElementById("previousRowsButton");
    const nextRowsButton = document.getElementById("nextRowsButton");
    const rowsPageText = document.getElementById("rowsPageText");
    const ratesPage = document.getElementById("ratesPage");
    const ratesTableBody = document.getElementById("ratesTableBody");
    const rateCount = document.getElementById("rateCount");
    const lastSavedText = document.getElementById("lastSavedText");
    const saveRatesButton = document.getElementById("saveRatesBtn");
    const reloadRatesButton = document.getElementById("reloadRatesBtn");
    const toast = document.getElementById("toast");
    const toastIcon = document.getElementById("toastIcon");
    const toastMessage = document.getElementById("toastMessage");

    const auditLabels = {
        goldSilver: "Gold and Silver",
        diamondPolki: "Diamond and Polki",
        gemstones: "Gemstones",
        customerProducts: "Customer Products",
        special: "Special"
    };

    let activeAuditRun = null;
    let activeBucket = "error";
    let bucketOffset = 0;
    const pageSize = 25;
    let rateRecords = [];
    let ratesLoadedFor = "";

    function notify(message, icon = "!") {
        if (!toast || !toastMessage) return;
        if (toastIcon) toastIcon.textContent = icon;
        toastMessage.textContent = message;
        toast.classList.add("show");
        window.setTimeout(() => toast.classList.remove("show"), 3500);
    }

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function currentAudit() {
        return auditTypeSelect?.value || localStorage.getItem("haa_current_audit") || "goldSilver";
    }

    function updateAuditSelection(auditType) {
        const label = auditLabels[auditType] || auditType;
        localStorage.setItem("haa_current_audit", auditType);
        if (selectedAuditTitle) selectedAuditTitle.textContent = label;
        if (selectedAuditDescription) {
            selectedAuditDescription.textContent = "Ready to validate the uploaded ledger using configured audit rules.";
        }
        if (analyticsAudit) analyticsAudit.textContent = label;
    }

    async function parseResponse(response) {
        const body = await response.text();
        try {
            return JSON.parse(body);
        } catch {
            return { detail: body };
        }
    }

    function apiError(result, fallback) {
        const detail = result?.detail;
        if (detail && typeof detail === "object") {
            const columns = detail.missing_columns?.join(", ");
            return columns ? `${detail.message} Missing: ${columns}` : detail.message;
        }
        return detail || fallback;
    }

    function renderBucketCounts(result) {
        const separation = result.data_separation || {};
        const counts = {
            valid: separation.valid_rows?.count || 0,
            error: separation.error_rows?.count || 0,
            warning: separation.warning_rows?.count || 0
        };
        for (const bucket of Object.keys(counts)) {
            const element = document.getElementById(`${bucket}BucketCount`);
            if (element) element.textContent = counts[bucket];
        }
        if (resultControls) resultControls.hidden = false;
        document.querySelectorAll(".bucket-button").forEach(button => {
            button.classList.toggle("active", button.dataset.bucket === activeBucket);
        });
    }

    function renderRows(page) {
        if (!exceptionTableBody) return;
        if (!page.items?.length) {
            exceptionTableBody.innerHTML = `<tr><td colspan="25">No ${escapeHtml(activeBucket)} rows found.</td></tr>`;
        } else {
            const valueFor = (item, keys, fallback = "-") => {
                // The API may return original upload values inside one of these objects.
                const source = item.original_row || item.row_data || item.data || item;
                const normalized = Object.entries(source).reduce((values, [key, value]) => {
                    values[key.toLowerCase().replace(/[^a-z0-9]/g, "")] = value;
                    return values;
                }, {});

                for (const key of keys) {
                    const value = source[key] ?? normalized[key.toLowerCase().replace(/[^a-z0-9]/g, "")];
                    if (value !== undefined && value !== null && value !== "") return value;
                }
                return fallback;
            };

            exceptionTableBody.innerHTML = page.items.map(item => `
                <tr>
                    <td>${escapeHtml(valueFor(item, ["sno", "s_no", "serial_no", "row_number"], item.row_number ?? "-"))}</td>
                    <td>${escapeHtml(valueFor(item, ["voucher_no", "voucher_number", "vocher_no"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["date", "invoice_date", "voucher_date"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["name_of_the_party", "party_name", "customer_name", "party"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["sales_account", "sales_ledger", "sales_account_name"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["other_account", "other_ledger", "other_account_name"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["product", "product_name", "item_name"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["uom", "unit_of_measurement", "unit"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["quantity", "qty"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["free_quantity", "free_qty"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["unit_rate", "rate"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["gross_amount", "gross_value"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["cgst", "cgst_amount"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["sgst", "sgst_amount"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["igst", "igst_amount"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["gst_amount", "total_gst"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["net_amount", "net_value"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["manual_gross_wt", "manual_gross_weight", "gross_wt"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["auto_gross_wt", "auto_gross_weight"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["difference_in_gross_wt", "gross_wt_difference", "difference_gross_wt"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["pan", "pan_number"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["address_proof", "addressproof"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["address"]))}</td>
                    <td>${escapeHtml(valueFor(item, ["message", "error_message"], (item.issue_codes || []).join(", ") || "Valid"))}</td>
                    <td>${escapeHtml((item.issue_codes || []).join(", ") || item.status || "Valid")}</td>
                </tr>
            `).join("");
        }

        const totalPages = Math.max(1, Math.ceil((page.total_rows || 0) / pageSize));
        const currentPage = Math.floor(page.offset / pageSize) + 1;
        if (rowsPageText) rowsPageText.textContent = `Page ${currentPage} of ${totalPages}`;
        if (previousRowsButton) previousRowsButton.disabled = page.offset <= 0;
        if (nextRowsButton) nextRowsButton.disabled = page.offset + page.items.length >= page.total_rows;
    }

    async function loadRows() {
        if (!activeAuditRun) return;
        const query = new URLSearchParams({
            bucket: activeBucket,
            offset: String(bucketOffset),
            limit: String(pageSize)
        });
        try {
            const response = await fetch(`${apiBase}/audit-runs/${activeAuditRun.run_id}/rows?${query}`);
            const result = await parseResponse(response);
            if (!response.ok) throw new Error(apiError(result, "Unable to load audit rows."));
            renderRows(result);
        } catch (error) {
            notify(error.message || "Unable to load audit rows.");
        }
    }

    function renderResult(result) {
        activeAuditRun = result;
        activeBucket = "error";
        bucketOffset = 0;
        if (summarySection) summarySection.classList.remove("hidden");
        if (totalRowsMetric) totalRowsMetric.textContent = result.total_rows;
        if (errorRowsMetric) errorRowsMetric.textContent = result.error_count;
        if (salesLedgerMismatchMetric) salesLedgerMismatchMetric.textContent = result.sales_ledger_mismatch_count ?? 0;
        if (rangeDeviationMetric) rangeDeviationMetric.textContent = result.range_deviation_count;
        if (invalidUomMetric) invalidUomMetric.textContent = result.invalid_uom_count ?? 0;
        if (complianceMetric) complianceMetric.textContent = `${result.compliance_percentage}%`;
        if (validationStatusText) {
            const separation = result.data_separation || {};
            validationStatusText.textContent = `Valid ${separation.valid_rows?.count || 0} | Errors ${separation.error_rows?.count || 0} | Warnings ${separation.warning_rows?.count || 0}`;
        }
        if (lastValidation) lastValidation.textContent = "Completed";
        renderBucketCounts(result);
        loadRows();
    }

    async function submitAudit() {
        if (!auditTypeSelect?.value) return notify("Please select an audit type first.");
        if (!fileInput?.files?.length) return notify("Please upload an Excel ledger first.");
        const originalText = runValidationButton?.textContent || "Run validation";
        if (runValidationButton) {
            runValidationButton.disabled = true;
            runValidationButton.textContent = "Validating...";
        }
        try {
            const formData = new FormData();
            formData.append("audit_type", auditTypeSelect.value);
            formData.append("file", fileInput.files[0]);
            const response = await fetch(`${apiBase}/audit-runs`, { method: "POST", body: formData });
            const result = await parseResponse(response);
            if (!response.ok) throw new Error(apiError(result, "Validation failed."));
            renderResult(result);
            notify("Validation completed successfully.", "OK");
        } catch (error) {
            notify(error.message || "Unable to validate the uploaded file.");
        } finally {
            if (runValidationButton) {
                runValidationButton.textContent = originalText;
                runValidationButton.disabled = false;
            }
        }
    }

    function renderRates() {
        if (!ratesTableBody) return;
        if (!rateRecords.length) {
            ratesTableBody.innerHTML = "<tr><td colspan=\"3\">No rate rules configured.</td></tr>";
        } else {
            ratesTableBody.innerHTML = rateRecords.map((rate, index) => `
                <tr>
                    <td>${escapeHtml(rate.product)}</td>
                    <td><input class="rate-input api-rate-input" data-rate-index="${index}" data-rate-field="min" type="number" step="0.01" value="${escapeHtml(rate.allowed_min_value ?? rate.base_min_value ?? "")}"></td>
                    <td><input class="rate-input api-rate-input" data-rate-index="${index}" data-rate-field="max" type="number" step="0.01" value="${escapeHtml(rate.allowed_max_value ?? rate.base_max_value ?? "")}"></td>
                </tr>
            `).join("");
        }
        if (rateCount) rateCount.textContent = `${rateRecords.length} product${rateRecords.length === 1 ? "" : "s"}`;
    }

    async function loadRates(auditType = currentAudit()) {
        try {
            const response = await fetch(`${apiBase}/rates/${encodeURIComponent(auditType)}`);
            const result = await parseResponse(response);
            if (!response.ok) throw new Error(apiError(result, "Unable to load rate rules."));
            rateRecords = result;
            ratesLoadedFor = auditType;
            renderRates();
        } catch (error) {
            notify(error.message || "Unable to load rate rules.");
        }
    }

    async function saveRates() {
        if (ratesLoadedFor !== currentAudit()) await loadRates(currentAudit());
        const payload = rateRecords.map((rate, index) => {
            const minInput = document.querySelector(`[data-rate-index="${index}"][data-rate-field="min"]`);
            const maxInput = document.querySelector(`[data-rate-index="${index}"][data-rate-field="max"]`);
            const min = minInput?.value === "" ? null : Number(minInput.value);
            const max = maxInput?.value === "" ? null : Number(maxInput.value);
            return {
                product: rate.product,
                category: rate.category,
                base_min_value: rate.base_min_value,
                base_max_value: rate.base_max_value,
                allowed_min_value: Number.isFinite(min) ? min : null,
                allowed_max_value: Number.isFinite(max) ? max : null,
                rule: rate.rule,
                open_ended_upper: rate.open_ended_upper
            };
        });
        try {
            const response = await fetch(`${apiBase}/rates/${encodeURIComponent(currentAudit())}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const result = await parseResponse(response);
            if (!response.ok) throw new Error(apiError(result, "Unable to save rate rules."));
            rateRecords = result;
            renderRates();
            if (lastSavedText) lastSavedText.textContent = new Date().toLocaleString();
            notify("Rate rules saved successfully.", "OK");
        } catch (error) {
            notify(error.message || "Unable to save rate rules.");
        }
    }

    auditTypeSelect?.addEventListener("change", event => {
        event.stopImmediatePropagation();
        updateAuditSelection(auditTypeSelect.value);
    }, true);

    runValidationButton?.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        submitAudit();
    }, true);

    document.querySelectorAll(".bucket-button").forEach(button => {
        button.addEventListener("click", () => {
            activeBucket = button.dataset.bucket;
            bucketOffset = 0;
            document.querySelectorAll(".bucket-button").forEach(item => item.classList.toggle("active", item === button));
            loadRows();
        });
    });

    previousRowsButton?.addEventListener("click", () => {
        bucketOffset = Math.max(0, bucketOffset - pageSize);
        loadRows();
    });

    nextRowsButton?.addEventListener("click", () => {
        bucketOffset += pageSize;
        loadRows();
    });

    function openExport(url) {
        if (!url) return notify("Run validation before exporting results.");
        window.open(url.startsWith("/") ? `http://127.0.0.1:8000${url}` : url, "_blank");
    }

    exportExcelButton?.addEventListener("click", () => openExport(activeAuditRun?.xlsx_export_url));
    exportCsvButton?.addEventListener("click", () => openExport(activeAuditRun?.csv_export_url));
    exportPdfButton?.addEventListener("click", () => openExport(activeAuditRun?.pdf_export_url));

    saveRatesButton?.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        saveRates();
    }, true);

    reloadRatesButton?.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        loadRates(currentAudit());
    }, true);

    if (ratesPage) {
        const observer = new MutationObserver(() => {
            if (!ratesPage.classList.contains("hidden") && ratesLoadedFor !== currentAudit()) {
                loadRates(currentAudit());
            }
        });
        observer.observe(ratesPage, { attributes: true, attributeFilter: ["class"] });
    }

    updateAuditSelection(auditTypeSelect?.value || localStorage.getItem("haa_current_audit") || "goldSilver");
});
