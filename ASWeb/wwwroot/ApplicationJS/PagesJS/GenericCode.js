function bindDataTable(tableId, ajaxUrl, columnsConfig, exportFileName, sortIndex, showExportButton) {
    const buttons = [];
    if (showExportButton === true) {
        buttons.push({
            "extend": "excel",
            "text": 'Export Excel',
            "titleAttr": "Excel",
            "className": 'btn btn-primary',
            "action": newexportaction,
            init: function (api, node, config) {
                $(node).removeClass('dt-button');
            },
            "filename": generateExportFileName(exportFileName)
        });
    }
    const dataTable = $("#" + tableId).DataTable({
        "processing": true,
        "retrieve": true,
        "serverSide": true,
        "ajax": {
            "url": ajaxUrl,
            "type": "GET",
            "datatype": "json"
        },
        "columns": columnsConfig,
        dom: 'Bfrtip',
        "buttons": buttons,
        "rowReorder": {
            "selector": 'td:nth-child(' + sortIndex + ')'
        },
        "drawCallback": function () {
            adjustTableLayout(tableId);
        }
    });

    return dataTable;
}
function bindCommonDataTable(tableId, ajaxUrl, columnsConfig, exportFileName, sortIndex, showExportButton, hiddencolumns, LoadByFilter = false) {
    const buttons = [];
    if (showExportButton) {
        buttons.push({
            extend: "excel",
            text: 'Export Excel',
            titleAttr: "Excel",
            className: 'btn btn-primary',
            //action: newexportaction,
            exportOptions: {
                columns: ':gt(0):not(:last-child)'
            },
            filename: generateExportFileName(exportFileName)
        });
    }

    const columnDefs = [];

    if (hiddencolumns === undefined) {
        columnDefs.push({
            targets: 0,
            className: "clshidden",
            searchable: false
        });
    } else if (hiddencolumns !== -1) {
        // If hiddencolumns is not undefined or -1, customize columnDefs
        columnDefs.push({
            targets: hiddencolumns,
            className: "clshidden",
            searchable: false
        });
    } else {
        columnDefs.push({
            targets: hiddencolumns,
            className: "clshidden",
            searchable: false
        });
    }

    if ($.fn.DataTable.isDataTable('#' + tableId)) {
        // Destroy the existing DataTable
        $('#' + tableId).DataTable().destroy();
    }

    const dataTable = $("#" + tableId).DataTable({
        ajax: {
            url: ajaxUrl,
            type: "GET",
            dataSrc: ''
        },
        "responsive": true,
        columnDefs: columnDefs,
        order: sortIndex !== undefined ? [[sortIndex, "desc"]] : [],
        columns: columnsConfig,
        dom: 'Bfrtip',
        buttons: buttons,
        initComplete: function (settings, json) {
            // Move the filter input into the dt-buttons div after DataTable initialization
            if (showExportButton && LoadByFilter) {
                $('#' + tableId + '_filter').prependTo('.dt-buttons');
            }
        }
    });
    return dataTable;
}
function adjustTableLayout(tableId) {
    $('#' + tableId).css('width', '100%');
}
function generateExportFileName(fileName) {
    var d = new Date();
    var l = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    var n = d.getHours() + "-" + d.getMinutes() + "-" + d.getSeconds();
    return fileName + "_" + l + " " + n;
}
/* Open Common Model popup */
function openModal(url, contentCallback) {
    // Prevent multiple modals from opening
    //if ($("#myModal").hasClass("show")) {
    //    return;
    //}

    $.ajax({
        url: url,
        type: 'GET',
        dataType: 'html',
        success: function (response) {
            if (response.includes("LogOut")) {
                var responseData = JSON.parse(response);
                // Redirect to the URL returned from the server
                window.location.href = responseData.redirectUrl;
            } else {
                if (contentCallback && typeof contentCallback === 'function') {
                    contentCallback(response);
                }
                $('#myModal').modal({
                    backdrop: 'static', // Prevents closing on clicking outside modal
                    keyboard: false     // Prevents closing on Escape key
                });
                $("#myModal").modal("show");
            }
        },
        error: function (xhr, status, error) {
            console.log(error); // Handle AJAX errors gracefully
        }
    });
}
function handleSaveButtonClick(event, formSelector, saveUrl, successCallback, errorCallback, dataTableInstance = undefined) {
    // Disable the form elements and submit button to prevent multiple clicks
    $(event.target).prop("disabled", true);

    event.preventDefault();
    var formData = $(formSelector).serialize();
    $.ajax({
        type: "POST",
        url: saveUrl,
        data: formData,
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
            if (dataTableInstance != undefined) {
                dataTableInstance.ajax.reload(null, false); // Use false to keep current paging
            }
            if (successCallback) {
                successCallback(response);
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
}