var dataTable;
$(document).ready(function () {
    fetchDataAndInitializeTable();
    $("body").on('click', '#btnDetail', function () {
        var Id = $(this).data('id'); // Use data() method to get data attributes
        openModal('/PO/EditPurchaseOrders?Id=' + Id, // Replace with your modal URL
            function (response) {
                // Customize modal content here
                $("#myModal").empty().html(response);
            }
        );
    });
    let rowIndex = 0;
    $(document).on("click", "#addRow", function () {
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
    $(document).on("click", "#btnSavePO", function () {
        let master = {
            WarehouseId: $("[name='Master.WarehouseId']").val(),
            VendorId: $("[name='Master.VendorId']").val(),
            ReferenceNo: $("[name='Master.ReferenceNo']").val(),
            PODate: $("[name='Master.PODate']").val(),
            PaymentTermId: $("#Master_PaymentTermId").val(),
            Id: $("#Master_Id").val(),
        };

        if (master.VendorId == 0 || !master.ReferenceNo || !master.PODate) {
            toastr.error("Please fill all required master fields.");
            return;
        }

        let poDetails = [];
        $("#purchaseOrderBody tr").each(function () {
            if ($(this).attr("id") === "templateRow") return; // skip template

            let id = $(this).find("input[name*='Id']").val();
            let desc = $(this).find("input[name*='Description']").val();
            let prodId = $(this).find("select[name*='ProductId']").val();
            let qty = $(this).find("input[name*='Quantity']").val();
            let rate = $(this).find("input[name*='Rate']").val();
            let tax = $(this).find("input[name*='TaxPercentage']").val();

            if (prodId && prodId != 0) {
                poDetails.push({
                    Id: id,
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
                if (response.success) {
                    toastr.success(response.message);
                    $("#myModal").modal("hide");
                }
                else {
                    toastr.error(response.message);
                }    
            },
            error: function () {
                toastr.error("Error while saving PO.");
            }
        });
    });
});
async function fetchDataAndInitializeTable() {
    var url = "/PO/GetPurchaseOrders"; // Replace with your actual URL
    var tableId = "tblPO"; // Replace with your table ID
    var sortIndex = 0; // Replace with your desired sorting column index
    var fileName = "POList"; // Replace with your desired file name
    var showExportButton = true; // Replace with true or false based on your needs
    var columnsConfig = [
        { "data": "id", "autoWidth": true },
        { "data": "vendorDesc", "autoWidth": true },
        { "data": "warehouseDesc", "autoWidth": true },
        { "data": "poDate", "autoWidth": true },     
        {
            "data": null,
            "render": function (data, type, row) {
                return "";
            },
            "createdCell": function (cell, cellData, rowData, rowIndex, colIndex) {
                $(cell).html("<a href='#' id='btnDetail' data-id='" + cellData.id + "'> <i class='bx bx-edit' title='Edit'></i></a>");
            },
            "width": "5%"
        }
    ];
    try {
        dataTable = await bindCommonDataTable(tableId, url, columnsConfig, fileName, sortIndex, showExportButton, []);
    } catch (error) {
        // Handle the error gracefully
    }
}