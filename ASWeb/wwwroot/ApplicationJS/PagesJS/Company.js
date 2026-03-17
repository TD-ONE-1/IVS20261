var dataTable;
$(document).ready(function () {
    fetchDataAndInitializeTable();
    $(document).on("click", ".clsSave", function (event) {
        handleSaveButtonClick(
            event,
            "#frmCompany", // Form selector
            "/Company/SaveCompany", // Save URL
            function (response) {
            },
            function (xhr) {
                // Error callback logic
                console.error("Save error:", xhr);
            }, dataTable
        );
    });
    $("#btnAddCompany").on("click", function () {
        openModal("/Company/AddCompany", // Replace with your modal URL
            function (response) {
                // Customize modal content here
                $("#myModal").empty().html(response);
            }
        );
    });

    $("body").on('click', '#btnDetail', function () {
        var Id = $(this).data('id'); // Use data() method to get data attributes
        openModal('/Company/EditCompany?Id=' + Id, // Replace with your modal URL
            function (response) {
                // Customize modal content here
                $("#myModal").empty().html(response);
            }
        );
    });
});
async function fetchDataAndInitializeTable() {
    var url = "/Company/GetCompany"; // Replace with your actual URL
    var tableId = "tblCompany"; // Replace with your table ID
    var sortIndex = 0; // Replace with your desired sorting column index
    var fileName = "CompanyList"; // Replace with your desired file name
    var showExportButton = true; // Replace with true or false based on your needs
    var columnsConfig = [
        { "data": "companyId", "autoWidth": true },
        { "data": "companyName", "autoWidth": true },
        { "data": "datePattern", "autoWidth": true },
        { "data": "currency", "autoWidth": true },
        { "data": "period", "autoWidth": true },
        { "data": "fiscalYear", "autoWidth": true },     
        {
            "data": null,
            "render": function (data, type, row) {
                return "";
            },
            "createdCell": function (cell, cellData, rowData, rowIndex, colIndex) {
                $(cell).html("<a href='#' id='btnDetail' data-id='" + cellData.companyId + "'> <i class='bx bx-edit' title='Edit'></i></a>");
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