const employeeForm = document.getElementById("employeeForm");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");

const employeeTable = document.getElementById("employeeTable");

const totalEmployees = document.getElementById("totalEmployees");
const totalDepartments = document.getElementById("totalDepartments");

const API_BASE = 'https://your-api-domain.com/api';

const HEADERS = {
    'Content-Type': 'application/json'
};

async function apiGet(path) {

    const res = await fetch(API_BASE + path);

    return res.json();
}

async function apiPost(path, body) {

    const res = await fetch(API_BASE + path, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify(body)
    });

    return res.json();
}

async function apiPut(path, body) {

    const res = await fetch(API_BASE + path, {
        method: 'PUT',
        headers: HEADERS,
        body: JSON.stringify(body)
    });

    return res.json();
}
async function apiDelete(path) {

    const res = await fetch(API_BASE + path, {
        method: 'DELETE'
    });

    return res.json();
}

async function loadDepartments() {

    try {

        const response = await apiGet('/EmployeeApp/GetDepartments');

        if (response.result === true) {

            const departments = response.data;

            const departmentSelect = document.getElementById("department");

            departments.forEach(function (department) {

                const option = document.createElement("option");

                option.value = department.departmentId;
                option.textContent = department.departmentName;

                departmentSelect.appendChild(option);

            });

            if (totalDepartments) {
                totalDepartments.textContent = departments.length;
            }

        }

    } catch (error) {

        console.log("Error loading departments:", error);

    }

}
async function loadDesignations(deptId) {

    try {

        const response = await apiGet(
            '/EmployeeApp/GetDesignationsByDeptId?deptId=' + deptId
        );

        if (response.result === true) {

            const designationSelect = document.getElementById("designation");

            designationSelect.innerHTML =
                '<option value="">Select Designation</option>';

            response.data.forEach(function (designation) {

                const option = document.createElement("option");

                option.value = designation.designationId;

                option.textContent = designation.designationName;

                designationSelect.appendChild(option);

            });

        }

    } catch (error) {

        console.log("Error loading designations:", error);

    }

}

const departmentSelect = document.getElementById("department");

departmentSelect.addEventListener("change", function () {

    const deptId = departmentSelect.value;

    const designationSelect = document.getElementById("designation");

    designationSelect.innerHTML =
        '<option value="">Select Designation</option>';

    if (deptId !== "") {

        loadDesignations(deptId);

    }

});
async function loadEmployees() {

    try {

        const response = await apiGet('/EmployeeApp/GetEmployees');

        if (response.result === true) {

            employees = response.data;

            totalEmployees.textContent = employees.length;

            displayEmployees(employees);

        }

    } catch (error) {

        console.log("Error loading employees:", error);

    }

}
function displayEmployees(employeeList) {

    employeeTable.innerHTML = "";

    employeeList.forEach(function (employee) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${employee.fullName}</td>
            <td>${employee.email}</td>
            <td>${employee.departmentName}</td>
            <td>${employee.designationName}</td>
            <td>
                <button onclick="editEmployee(${employee.employeeId})">
                    Edit
                </button>

                <button onclick="deleteEmployee(${employee.employeeId})">
                    Delete
                </button>
            </td>
        `;

        employeeTable.appendChild(row);

    });

}

employeeForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const employee = {

        fullName: fullName.value,

        email: email.value,

        phone: document.getElementById("phone").value,

        gender: document.getElementById("gender").value,

        dateOfJoining: document.getElementById("dateOfJoining").value,

        departmentId: Number(departmentSelect.value),

        designationId: Number(document.getElementById("designation").value),

        employeeType: document.getElementById("employeeType").value,

        salary: Number(document.getElementById("salary").value)

    };

    if (employee.employeeType === "Contact") {

        employee.employeeType = "Contract";

    }

    if (employee.employeeType === "Part-Time") {

        employee.employeeType = "Part-time";

    }


    try {

        let response;

        if (editingEmployeeId === null) {

            response = await apiPost(
                '/EmployeeApp/CreateEmployee',
                employee
            );

        } else {

            employee.employeeId = editingEmployeeId;

            response = await apiPut(
                '/EmployeeApp/UpdateEmployee?id=' + editingEmployeeId,
                employee
            );

        }


        if (response.result === true) {

            if (editingEmployeeId === null) {

                alert("Employee added successfully!");

            } else {

                alert("Employee updated successfully!");

            }

            employeeForm.reset();

            editingEmployeeId = null;

            document.querySelector("#employeeForm button").textContent =
                "Add Employee";

            document.getElementById("designation").innerHTML =
                '<option value="">Select Designation</option>';

            loadEmployees();

        } else {

            alert(response.message);

        }

    } catch (error) {

        console.log("Error saving employee:", error);

        alert("Error saving employee!");

    }

});
async function editEmployee(id) {

    try {

        const response = await apiGet('/EmployeeApp/' + id);

        if (response.result === true) {

            const employee = response.data;

            editingEmployeeId = id;

            fullName.value = employee.fullName;

            email.value = employee.email;

            document.getElementById("phone").value =
                employee.phone;

            document.getElementById("gender").value =
                employee.gender;

            document.getElementById("dateOfJoining").value =
                employee.dateOfJoining.split("T")[0];

            departmentSelect.value =
                employee.departmentId;

            await loadDesignations(employee.departmentId);

            document.getElementById("designation").value =
                employee.designationId;

            document.getElementById("employeeType").value =
                employee.employeeType;

            document.getElementById("salary").value =
                employee.salary;

            document.querySelector("#employeeForm button").textContent =
                "Update Employee";

            document.querySelector(".employee-form").scrollIntoView({
                behavior: "smooth"
            });

        }

    } catch (error) {

        console.log("Error loading employee:", error);

    }

}
async function deleteEmployee(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (confirmDelete) {

        try {

            const response = await apiDelete(
                '/EmployeeApp/DeleteEmployee?id=' + id
            );

            if (response.result === true) {

                alert("Employee deleted successfully!");

                loadEmployees();

            } else {

                alert(response.message);

            }

        } catch (error) {

            console.log("Error deleting employee:", error);

        }

    }

}

const searchEmployee = document.getElementById("searchEmployee");

searchEmployee.addEventListener("input", function () {

    const searchValue = searchEmployee.value.toLowerCase();

    const filteredEmployees = employees.filter(function (employee) {

        return employee.fullName.toLowerCase().includes(searchValue)
            || employee.email.toLowerCase().includes(searchValue)
            || employee.departmentName.toLowerCase().includes(searchValue)
            || employee.designationName.toLowerCase().includes(searchValue);

    });

    displayEmployees(filteredEmployees);

});

loadDepartments();

loadEmployees();


