 // Toggle password visibility
        function togglePassword() {
            const passwordField = document.getElementById('password');
            const toggleIcon = document.querySelector('.password-toggle i');
            
            if (passwordField.type === 'password') {
                passwordField.type = 'text';
                toggleIcon.className = 'fas fa-eye-slash';
            } else {
                passwordField.type = 'password';
                toggleIcon.className = 'fas fa-eye';
            }
        }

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

        // Form submission
        document.getElementById("loginForm").addEventListener("submit", async function (e) {
            e.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const rememberMe = document.getElementById("rememberMe").checked;

            const messageDiv = document.getElementById("message");
            messageDiv.innerHTML = ""; // Clear old messages

            // Basic validation
            if (!email || !password) {
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-circle me-2"></i>Please fill in all fields.
                    </div>`;
                return;
            }

            const loginBtn = document.getElementById("loginBtn");
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';

            const loginData = {
                email: email,
                password: password
            };

            try {
                const response = await fetch("http://localhost:8080/api/auth/login", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(loginData)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || `Login failed: ${response.status}`);
                }

                const token = data.token;
                const userRole = data.role;

                // Set cookie with expiration based on remember me
                const cookieDays = rememberMe ? 7 : 1;
                
                if (userRole === "VILLAGER") {
                    setCookie("jwt_villager", token, cookieDays);
                } else if (userRole === "ADMIN" || userRole === "PANCHAYAT") {
                    setCookie("jwt_admin", token, cookieDays);
                }

                messageDiv.innerHTML = `
                    <div class="alert alert-success">
                        <i class="fas fa-check-circle me-2"></i>Login successful! Redirecting...
                    </div>`;

                setTimeout(() => {
                    if (userRole === 'PANCHAYAT' || userRole === 'ADMIN') {
                        window.location.href = "/admin/Html/admin-dashboard.html";
                    } else {
                        window.location.href = "/villager/Html/villager-dashboard.html";
                    }
                }, 1500);

            } catch (err) {
                console.error("Login error:", err);
                messageDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-triangle me-2"></i>${err.message || "Invalid email or password"}
                    </div>`;
            } finally {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Sign In';
            }
        });

        // Add focus effects
        document.querySelectorAll('.form-control').forEach(input => {
            input.addEventListener('focus', function() {
                this.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', function() {
                this.parentElement.classList.remove('focused');
            });
        });