var dataTable;
$(document).ready(function () {
    fetchDataAndInitializeTable();
    $(document).on("click", ".clsSave", function (event) {
        var formData = new FormData($("#frmWarehouse")[0]);

        $.ajax({
            url: "/Warehouse/SaveWarehouse",
            type: "POST",
            data: formData,
            contentType: false, // Needed for FormData
            processData: false, // Needed for FormData
            success: function (response) {
                if (typeof response === "string") {
                    response = JSON.parse(response);
                }
                if (response.success) {
                    toastr.success(response.message);
                    $("#myModal").modal("hide");
                } else {
                    toastr.error(response.message);
                }
                if (dataTable != undefined) {
                    dataTable.ajax.reload(null, false); // Use false to keep current paging
                }
            },
            error: function (xhr) {
                console.warn(xhr);
                if (xhr.status === 400) {
                    // Handle validation errors
                    var errors = xhr.responseJSON;
                    if (errors != undefined) {
                        var errorHtml = "<ul>";
                        for (var i = 0; i < errors.length; i++) {
                            errorHtml += "<li>" + errors[i] + "</li>";
                        }
                        errorHtml += "</ul>";
                    } else {
                        var errorHtml = "<ul><li>" + xhr.responseText + "</li></ul>";
                    }
                    $("#errorContainer").html(errorHtml);
                } else {
                }
                if (errorCallback) {
                    errorCallback(xhr);
                }
            },
            complete: function () {
                // Re-enable the button after the request completes
                $(event.target).prop("disabled", false);
            }
        });
    });
    $("#btnAddWarehouse").on("click", function () {
        openModal("/Warehouse/AddWarehouse", // Replace with your modal URL
            function (response) {
                // Customize modal content here
                $("#myModal").empty().html(response);
            }
        );
    });

    $("body").on('click', '#btnDetail', function () {
        var Id = $(this).data('id'); // Use data() method to get data attributes
        openModal('/Warehouse/EditWarehouse?Id=' + Id, // Replace with your modal URL
            function (response) {
                // Customize modal content here
                $("#myModal").empty().html(response);
            }
        );
    });
});
async function fetchDataAndInitializeTable() {
    var url = "/Warehouse/GetWarehouse"; // Replace with your actual URL
    var tableId = "tblWarehouse"; // Replace with your table ID
    var sortIndex = 0; // Replace with your desired sorting column index
    var fileName = "WarehouseList"; // Replace with your desired file name
    var showExportButton = true; // Replace with true or false based on your needs
    var columnsConfig = [
        { "data": "description", "autoWidth": true },
        { "data": "address", "autoWidth": true },
        { "data": "primaryLocation", "autoWidth": true },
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