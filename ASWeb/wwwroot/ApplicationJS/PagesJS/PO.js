let poDetails = [];

$(document).ready(function () {
    let rowIndex = 0;
    document.getElementById("addRow").addEventListener("click", function () {
        rowIndex++;
        let template = document.getElementById("templateRow");
        let clone = template.cloneNode(true);
        clone.style.display = "";
        clone.id = "";

        clone.querySelectorAll("input, select").forEach(el => {
            el.name = el.name.replace("[0]", `[${rowIndex}]`);
        });

        document.getElementById("purchaseOrderBody").appendChild(clone);
    });
    document.addEventListener("click", function (e) {
        if (e.target && e.target.classList.contains("removeRow")) {
            e.target.closest("tr").remove();
        }
    });
    $("#ddlVendorId").change(function () {
        var vendorId = $(this).val();

        if (vendorId && vendorId !== "0") {
            $.ajax({
                url: "/PO/GetPaymentTerm",
                type: "GET",
                data: { vendorId: vendorId },
                success: function (response) {
                    if (response.success) {
                        $("#Master_PaymentTermId").val(response.paymentTermId);
                        $("#Master_PaymentTerm").val(response.paymentTermName);
                        $("#paymentTermDiv").show();
                    } else {
                        $("#Master_PaymentTermId").val(0);
                        $("#Master_PaymentTerm").val("");
                        $("#paymentTermDiv").hide();
                    }
                }
            });
        } else {
            $("#PaymentTerm").val("");
            $("#paymentTermDiv").hide();
        }
    });
    $("#btnSavePO").click(function () {
        let master = {
            WarehouseId: $("[name='Master.WarehouseId']").val(),
            VendorId: $("[name='Master.VendorId']").val(),
            ReferenceNo: $("[name='Master.ReferenceNo']").val(),
            PODate: $("[name='Master.PODate']").val(),
            PaymentTermId: $("#Master_PaymentTermId").val(), 
        };

        if (master.VendorId == 0 || !master.ReferenceNo || !master.PODate) {
            toastr.error("Please fill all required master fields.");
            return;
        }

        let poDetails = [];
        $("#purchaseOrderBody tr").each(function () {
            if ($(this).attr("id") === "templateRow") return; // skip template

            let desc = $(this).find("input[name*='Description']").val();
            let prodId = $(this).find("select[name*='ProductId']").val();
            let qty = $(this).find("input[name*='Quantity']").val();
            let rate = $(this).find("input[name*='Rate']").val();
            let tax = $(this).find("input[name*='TaxPercentage']").val();

            if (prodId && prodId != 0) {
                poDetails.push({
                    Description: desc,
                    ProductId: prodId,
                    Quantity: qty,
                    Rate: rate,
                    TaxPercentage: tax
                });
            }
        });

        if (poDetails.length === 0) {
            toastr.error("Please add at least one detail.");
            return;
        }

        let payload = {
            Master: master,
            Details: poDetails
        };

        $.ajax({
            url: "/PO/SavePO",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify(payload),
            success: function (response) {
                if (typeof response === "string") {
                    response = JSON.parse(response);
                }
                toastr.success(response.message);
                setTimeout(function () {
                    window.location.href = "/PO/Index";
                }, 2000);
            },
            error: function () {
                toastr.error("Error while saving PO.");
            }
        });
    });
});