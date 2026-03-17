$(document).ready(function () {
    $('#ddlWareHouse').on('change', function () {
        var selectedValue = $(this).val();
        var productId = $("#ddlProduct").val();

        try {
            if (productId == 0) {
                toastr.error('Please select a Product first!');
                $(this).val(''); // no trigger('change')
                return;
            } else {
                fetchDataAndInitializeTable(productId, selectedValue);
            }
        } catch (error) {
            console.log(error);
        }
    });
});

async function fetchDataAndInitializeTable(productId, selectedValue) {
    var url = "/Inventory/InventoryHistory?productId=" + productId + "&wareHouseId=" + selectedValue;
    var tableId = "tblHistory";
    var sortIndex = 0;
    var fileName = "InventoryHistory";
    var showExportButton = true;

    var columnsConfig = [
        { "data": "documentType", "autoWidth": true },
        { "data": "description", "autoWidth": true },
        { "data": "product", "autoWidth": true },
        { "data": "fromWarehouse", "autoWidth": true },
        { "data": "toWarehouse", "autoWidth": true },
        { "data": "quantity", "autoWidth": true },
        { "data": "cost", "autoWidth": true },
        { "data": "accountCode", "autoWidth": true }
    ];

    try {
        dataTable = await bindCommonDataTable(tableId, url, columnsConfig, fileName, sortIndex, showExportButton, []);
    } catch (error) {
        console.log(error);
    }
}
