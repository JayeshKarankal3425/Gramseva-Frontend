// Helper function to store cookies
        function setCookie(name, value, days) {
            let expires = "";
            if (days) {
                const date = new Date();
                date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
                expires = "; expires=" + date.toUTCString();
            }
            document.cookie = name + "=" + value + expires + "; path=/; SameSite=Lax";
        }
    
        function isAlphaNumeric(str) {
            var code, i, len;
            for (i = 0, len = str.length; i < len; i++) {
                code = str.charCodeAt(i);
                if (!(code > 47 && code < 58) && // numeric (0-9)
                    !(code > 64 && code < 91) && // upper alpha (A-Z)
                    !(code > 96 && code < 123)) { // lower alpha (a-z)
                return false;
                }
            }
            return true;
        };

        // Toggle password visibility
        function togglePassword(fieldId) {
            const field = document.getElementById(fieldId);
            const toggle = field.parentElement.nextElementSibling;
            
            if (field.type === "password") {
                field.type = "text";
                toggle.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                field.type = "password";
                toggle.innerHTML = '<i class="fas fa-eye"></i>';
            }
        }

        // Form submission
        document.getElementById("registerForm").addEventListener("submit", async function (e) {
            e.preventDefault();

            const firstName = document.getElementById("firstName").value.trim();
            const lastName = document.getElementById("lastName").value.trim();
            const mobileNo = document.getElementById("mobileNo").value.trim();
            const email = document.getElementById("email").value.trim();
            const wardNo = document.getElementById("villageWardNo").value.trim();
            const role = document.getElementById("role").value;
            const gender = document.getElementById("gender").value;
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            const messageDiv = document.getElementById("message");
            messageDiv.innerHTML = ""; // Clear old messages
            // Validation
            if (password !== confirmPassword) {
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-circle me-2"></i>Passwords do not match!
                    </div>`;
                return;
            }

            if (mobileNo.length !== 10 || !/^\d+$/.test(mobileNo)) {
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-circle me-2"></i>Mobile number must be 10 digits.
                    </div>`;
                return;
            }

            if (password.length < 6 && isAlphaNumeric(password)) {
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-circle me-2"></i>Password must be at least 6 characters long ans mix of letters and numbers.
                    </div>`;
                return;
            }

            const registerBtn = document.getElementById("registerBtn");
            registerBtn.disabled = true;
            registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';

            const userData = {
                firstName: firstName,
                lastName: lastName,
                mobileNo: mobileNo,
                email: email,
                villageWardNo: parseInt(wardNo),
                role: role,
                gender: gender,
                password: password
            };

            try {
                const response = await fetch("http://localhost:8080/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(userData)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Registration failed");
                }

                const token = data.token;
                const userRole = data.role;

                // Set cookie based on role
                if (userRole === "VILLAGER") {
                    setCookie("jwt_villager", token, 7);
                } else {
                    setCookie("jwt_admin", token, 7);
                }

                messageDiv.innerHTML = `
                    <div class="alert alert-success">
                        <i class="fas fa-check-circle me-2"></i>Registration successful! Redirecting...
                    </div>`;

                setTimeout(() => {
                    if (userRole === 'PANCHAYAT') {
                        window.location.href = "/admin-dashboard.html";
                    } else {
                        window.location.href = "/villager/Html/villager-dashboard.html";
                    }
                }, 1500);

            } catch (err) {
                console.error("Registration error:", err);
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-triangle me-2"></i>${err.message}
                    </div>`;
            } finally {
                registerBtn.disabled = false;
                registerBtn.innerHTML = '<i class="fas fa-user-plus me-2"></i>Create Account';
            }
        });

        // Real-time validation for mobile number
        document.getElementById("mobileNo").addEventListener("input", function(e) {
            this.value = this.value.replace(/\D/g, '').slice(0, 10);
        });