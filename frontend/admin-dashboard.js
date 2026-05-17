const adminTableBody = document.getElementById("adminTableBody");
const today = new Date().toISOString().slice(0, 10);
let allAttendance = [];
let allStudents = [];

window.addEventListener("load", () => {
    const teacherId = localStorage.getItem("userId");
    console.log("Teacher ID:", teacherId); // new
    if (!teacherId) {
        window.location.href = "login.html";
        return;
    }

    fetch(`http://localhost:8080/teacher/${teacherId}`)
        .then(res => {
            console.log("Teacher response status:", res.status); // 👈 HERE
            return res.json();
        })
        // .then(teacher => {
        .then(teacher => {
            if (!teacher || !teacher.name) {
                console.error("Teacher not found or invalid response", teacher);
                return;
            }
            document.getElementById("teacherName").innerText = teacher.name;
            document.getElementById("welcomeName").innerText = `Welcome, ${teacher.name} 👋`;
        })

    // TOTAL STUDENTS
    fetch("http://localhost:8080/students")
        .then(res => res.json())
        .then(students => {
            allStudents = students;
            document.getElementById("totalStudents").innerText = students.length;
        });

    // ALL ATTENDANCE
    fetch("http://localhost:8080/attendance/all")
        .then(res => res.json())
        .then(data => {
            allAttendance = data;

            const todayAttendance = data.filter(att =>
                att.timeStamp.startsWith(today)
            );

            document.getElementById("presentToday").innerText = todayAttendance.length;
            document.getElementById("absentToday").innerText = allStudents.length - todayAttendance.length;

            const rate = allStudents.length > 0
                ? ((todayAttendance.length / allStudents.length) * 100).toFixed(1)
                : 0;
            document.getElementById("attendanceRate").innerText = rate + "%";

            renderTable(todayAttendance);
        });
});

function renderTable(data) {
    adminTableBody.innerHTML = "";
    if (data.length === 0) {
        adminTableBody.innerHTML = `
            <tr>
                <td colspan="5">No Attendance Records Found</td>
            </tr>
        `;
        return;
    }

    data.slice().reverse().forEach(att => {
        const date = new Date(att.timeStamp);
        adminTableBody.innerHTML += `
            <tr>
                <td>${att.student.name}</td>
                <td>${att.student.enrollmentNumber}</td>
                <td>${date.toLocaleDateString()}</td>
                <td>${date.toLocaleTimeString()}</td>
                <td class="present">${att.status}</td>
            </tr>
        `;
    });
}

function filterRecords() {
    const search = document.getElementById("searchStudent").value.toLowerCase();
    const status = document.getElementById("statusFilter").value;
    const dateFilter = document.getElementById("filterDate").value;

    const filtered = allAttendance.filter(att => {
        const matchName = att.student.name.toLowerCase().includes(search);
        const matchStatus = status === "all" || att.status === status;
        const matchDate = !dateFilter || att.timeStamp.startsWith(dateFilter);
        return matchName && matchStatus && matchDate;
    });

    renderTable(filtered);
}

function logout() {
    localStorage.removeItem("userId");
    window.location.href = "login.html";
}
function startSession() {
    const teacherId = localStorage.getItem("userId");
    const courseId = parseInt(document.getElementById("courseSelect").value);
    const radius = 100;

    navigator.geolocation.getCurrentPosition(pos => {
        fetch("http://localhost:8080/class/session/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                teacherId: teacherId,
                courseId: courseId,
                centerLat: pos.coords.latitude,
                centerLng: pos.coords.longitude,
                radius: radius
            })
        })
            .then(res => res.text())
            .then(data => {
                alert("Session Started ✅");
                document.getElementById("sessionStatus").innerText = "Session Active ✅";
            });
    });
}

function endSession() {
    const teacherId = localStorage.getItem("userId");
    const courseId = document.getElementById("courseSelect").value;

    fetch(`http://localhost:8080/class/session/end?teacherId=${teacherId}&courseId=${courseId}`, {
        method: "POST"
    })
        .then(res => res.text())
        .then(data => {
            alert("Session Ended ❌");
            document.getElementById("sessionStatus").innerText = "No Active Session";
        });
}

// --- DARK MODE TOGGLE LOGIC ---
const themeToggle = document.getElementById('themeToggle');
const toggleIcon = themeToggle ? themeToggle.querySelector('i') : null;

// Initial Icon Check on Page Load
if (localStorage.getItem('theme') === 'dark') {
    if (toggleIcon) toggleIcon.className = 'fas fa-sun';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        // Toggle class on both HTML and Body for safety
        document.documentElement.classList.toggle('dark');
        document.body.classList.toggle('dark');

        const isDark = document.documentElement.classList.contains('dark');

        // Save preference
        localStorage.setItem('theme', isDark ? 'dark' : 'light');

        // Change Icon
        if (toggleIcon) {
            toggleIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
    });
}


//
//themeToggle.addEventListener('click', () => {
//    // HTML aur Body dono par toggle lagao
//    document.documentElement.classList.toggle('dark');
//    document.body.classList.toggle('dark');
//
//    // Check karo ki dark mode on hua ya nahi
//    const isDark = document.body.classList.contains('dark');
//
//    // Icon change logic
//    if (toggleIcon) {
//        toggleIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
//    }
//
//    // Save preference for all pages
//    localStorage.setItem('theme', isDark ? 'dark' : 'light');
//});