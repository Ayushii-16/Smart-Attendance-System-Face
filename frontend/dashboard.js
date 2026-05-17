window.addEventListener("load", () => {

   const enrollmentNumber = localStorage.getItem("userId");



    if (!enrollmentNumber) {
        window.location.href = "login.html";
        return;
    }

    // STUDENT DATA
    fetch(`http://localhost:8080/student/${enrollmentNumber}`)
        .then(async res => {

            if (!res.ok) {
                throw new Error("Student not found");
            }

            return res.json();
        })
        .then(student => {

            document.getElementById("welcomeName").innerHTML =
                "Welcome, " + student.name + " 👋";

            document.getElementById("userNameTop").innerText =
                student.name;

        })
        .catch(err => {
            console.error("Student Fetch Error:", err);
        });

    // ATTENDANCE DATA
    fetch(`http://localhost:8080/attendance/student/${enrollmentNumber}`)
        .then(async res => {

            if (!res.ok) {
                throw new Error("Attendance not found");
            }

            return res.json();
        })
        .then(data => {

            const today = new Date().toISOString().slice(0, 10);

            const todayRecord = data.find(att =>
                att.timeStamp.startsWith(today)
            );

            document.getElementById("attendanceStatus").innerHTML = 
                todayRecord ? "Present ✅" : "Absent ❌";

            document.getElementById("checkInTime").innerText =
                todayRecord
                    ? new Date(todayRecord.timeStamp).toLocaleTimeString()
                    : "--:--";

            document.getElementById("attendanceDate").innerText = today;

            document.getElementById("totalAttendance").innerText =
                data.length;

           const totalScheduled = 50; // Backend ke match karne ke liye 50 rakha hai
                   const attendedCount = data.length;
                   const currentPercent = ((attendedCount / totalScheduled) * 100).toFixed(1);
            document.getElementById("attendancePercent").innerText =
                currentPercent + "%";


             // UI Elements
             const card = document.getElementById("guidanceCard");
             const text = document.getElementById("guidanceText");
             const bar = document.getElementById("internalBar");
             const badge = document.getElementById("statusBadge");
             const icon = document.getElementById("guidanceIcon");

            if (card) {
                            card.style.display = "block";
                            // Animation trigger
                            setTimeout(() => {
                     const visualWidth = currentPercent > 0 ? currentPercent : 2;
                     bar.style.width = Math.min(currentPercent, 100) + "%"; }, 200);


             if (currentPercent < 75) {
                 // CRITICAL ZONE
                 const required = Math.ceil(0.75 * totalScheduled - attendedCount);
                 badge.innerText = "Critical Zone";
                 badge.style.background = "#fee2e2";
                 badge.style.color = "#ef4444";
                 icon.innerHTML = "⚠️";
                 card.style.borderLeftColor = "#ef4444";
                 bar.style.backgroundColor = "#ef4444";
                 text.innerHTML = `Your attendance is currently <b>${currentPercent}%</b>. You need to attend at least <b>${required} more classes</b> without any absences to reach the 75% requirement.`;
             }
             else if (currentPercent >= 90) {
                 // ELITE ZONE
                 badge.innerText = "Elite Performer";
                 badge.style.background = "#dcfce7";
                 badge.style.color = "#16a34a";
                 icon.innerHTML = "🌟";
                 card.style.borderLeftColor = "#22c55e";
             bar.style.backgroundColor = "#22c55e";
                 text.innerHTML = `Excellent work! Your <b>${currentPercent}%</b> attendance shows great discipline. Keep this up to qualify for academic honors and top-tier placement eligibility.`;
             }
             else {
                 // SAFE ZONE
                 badge.innerText = "Safe Zone";
                 badge.style.background = "#e0e7ff";
                 badge.style.color = "#4338ca";
                 icon.innerHTML = "✅";
                 card.style.borderLeftColor = "#6C63FF";
             bar.style.backgroundColor = "#6C63FF";
                 text.innerHTML = `You are on the right track with <b>${currentPercent}%</b>. Stay consistent to maintain your eligibility for upcoming semester exams.`;
             }
              }
        })
        .catch(err => {
            console.error("Attendance Fetch Error:", err);
        });

});

function logout() {
    localStorage.removeItem("userId");
    alert("Logged Out");
    window.location.href = "login.html";
}
themeToggle.addEventListener('click', () => {
    // HTML aur Body dono par toggle lagao
    document.documentElement.classList.toggle('dark');
    document.body.classList.toggle('dark');

    // Check karo ki dark mode on hua ya nahi
    const isDark = document.body.classList.contains('dark');

    // Icon change logic
    if (toggleIcon) {
        toggleIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    }

    // Save preference for all pages
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});


