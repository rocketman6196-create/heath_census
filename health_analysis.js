// Global variables
const addPatientButton = document.getElementById("addPatient");
const report = document.getElementById("report");
const btnSearch = document.getElementById('btnSearch');
const patients = [];

// Add patient function with validation
function addPatient() {
    // Get form values
    const name = document.getElementById("name").value.trim();
    const gender = document.querySelector('input[name="gender"]:checked');
    const age = document.getElementById("age").value;
    const condition = document.getElementById("condition").value;

    // Clear previous errors
    clearErrors();

    // Validate inputs
    let isValid = true;

    if (!name) {
        showError('name', 'Name is required');
        isValid = false;
    }

    if (!gender) {
        showError('gender', 'Please select a gender');
        isValid = false;
    }

    if (!age || age <= 0 || age > 120) {
        showError('age', 'Please enter a valid age (1-120)');
        isValid = false;
    }

    if (!condition) {
        showError('condition', 'Please select a condition');
        isValid = false;
    }

    // If validation passes, add patient
    if (isValid) {
        patients.push({ 
            name, 
            gender: gender.value, 
            age: parseInt(age), 
            condition 
        });
        resetForm();
        generateReport();
        showSuccess('Patient added successfully!');
    }
}

// Reset form function
function resetForm() {
    document.getElementById("name").value = "";
    const genderRadios = document.querySelectorAll('input[name="gender"]');
    genderRadios.forEach(radio => radio.checked = false);
    document.getElementById("age").value = "";
    document.getElementById("condition").value = "";
    clearErrors();
}

// Generate report function
function generateReport() {
    if (patients.length === 0) {
        report.innerHTML = '<p>No patient data available. Please add patients to generate a report.</p>';
        return;
    }

    const numPatients = patients.length;
    const conditionsCount = {
        Diabetes: 0,
        Thyroid: 0,
        "High Blood Pressure": 0,
    };
    const genderConditionsCount = {
        Male: {
            Diabetes: 0,
            Thyroid: 0,
            "High Blood Pressure": 0,
        },
        Female: {
            Diabetes: 0,
            Thyroid: 0,
            "High Blood Pressure": 0,
        },
    };

    // Count conditions by gender
    for (const patient of patients) {
        conditionsCount[patient.condition]++;
        genderConditionsCount[patient.gender][patient.condition]++;
    }

    // Generate report HTML
    let reportHTML = `<h3>Patient Analysis Report</h3>`;
    reportHTML += `<p><strong>Total Patients:</strong> ${numPatients}</p>`;
    
    reportHTML += `<h4>Conditions Breakdown:</h4>`;
    reportHTML += `<ul>`;
    for (const condition in conditionsCount) {
        reportHTML += `<li>${condition}: ${conditionsCount[condition]}</li>`;
    }
    reportHTML += `</ul>`;

    reportHTML += `<h4>Gender-Based Conditions:</h4>`;
    for (const gender in genderConditionsCount) {
        reportHTML += `<p><strong>${gender}:</strong></p>`;
        reportHTML += `<ul>`;
        for (const condition in genderConditionsCount[gender]) {
            if (genderConditionsCount[gender][condition] > 0) {
                reportHTML += `<li>${condition}: ${genderConditionsCount[gender][condition]}</li>`;
            }
        }
        reportHTML += `</ul>`;
    }

    report.innerHTML = reportHTML;
}

// Search condition function with error handling
function searchCondition() {
    const input = document.getElementById('conditionInput').value.trim().toLowerCase();
    const resultDiv = document.getElementById('result');
    
    // Clear previous results and errors
    resultDiv.innerHTML = '';
    clearSearchError();
    
    if (!input) {
        showSearchError('Please enter a condition to search');
        return;
    }

    // Show loading state
    resultDiv.innerHTML = '<p>Searching...</p>';

    fetch('health_analysis.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Network response was not ok: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const condition = data.conditions.find(item => 
                item.name.toLowerCase() === input
            );

            if (condition) {
                const symptoms = condition.symptoms.join(', ');
                const prevention = condition.prevention.join(', ');
                const treatment = condition.treatment;

                let resultHTML = `
                    <div class="condition-details">
                        <h2>${condition.name}</h2>
                        <img src="${condition.imagesrc}" alt="${condition.name}">
                        <p><strong>Symptoms:</strong> ${symptoms}</p>
                        <p><strong>Prevention:</strong> ${prevention}</p>
                        <p><strong>Treatment:</strong> ${treatment}</p>
                    </div>
                `;
                resultDiv.innerHTML = resultHTML;
            } else {
                resultDiv.innerHTML = '<p class="error">Condition not found. Please check your spelling or try a different condition.</p>';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            resultDiv.innerHTML = '<p class="error">An error occurred while fetching data. Please try again later.</p>';
        });
}

// Error handling functions
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.createElement('span');
    errorElement.className = 'error';
    errorElement.textContent = message;
    
    // Insert error message after the field
    field.parentNode.appendChild(errorElement);
    
    // Highlight the field with error
    field.style.borderColor = '#e74c3c';
}

function showSearchError(message) {
    const searchContainer = document.getElementById('conditionInput').parentNode;
    const errorElement = document.createElement('span');
    errorElement.className = 'error';
    errorElement.textContent = message;
    errorElement.id = 'search-error';
    
    searchContainer.appendChild(errorElement);
}

function clearErrors() {
    // Remove all error messages
    const errorElements = document.querySelectorAll('.error');
    errorElements.forEach(element => element.remove());
    
    // Reset field borders
    const formFields = document.querySelectorAll('input, select');
    formFields.forEach(field => {
        field.style.borderColor = '#ddd';
    });
}

function clearSearchError() {
    const searchError = document.getElementById('search-error');
    if (searchError) {
        searchError.remove();
    }
}

function showSuccess(message) {
    // Create a temporary success message
    const successElement = document.createElement('div');
    successElement.className = 'success';
    successElement.textContent = message;
    successElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 15px 20px;
        border-radius: 4px;
        z-index: 1000;
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    `;
    
    document.body.appendChild(successElement);
    
    // Remove after 3 seconds
    setTimeout(() => {
        document.body.removeChild(successElement);
    }, 3000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    if (addPatientButton) {
        addPatientButton.addEventListener("click", addPatient);
    }
    
    if (btnSearch) {
        btnSearch.addEventListener('click', searchCondition);
        
        // Allow searching with Enter key
        const conditionInput = document.getElementById('conditionInput');
        if (conditionInput) {
            conditionInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    searchCondition();
                }
            });
        }
    }
    
    // Generate initial empty report
    if (report) {
        generateReport();
    }
});