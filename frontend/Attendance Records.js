// /* CURRENT ADMIN */
// const currentUser =
//     JSON.parse(localStorage.getItem("currentUser"));
// if (currentUser) {
//     document.getElementById("teacherName").innerText =
//         currentUser.fullName;
// }

// /* GET ATTENDANCE DATA */
// let attendanceData =
//     JSON.parse(localStorage.getItem("attendanceHistory")) || [];
// const adminTableBody =
//     document.getElementById("adminTableBody");


// /* RENDER TABLE */
// function renderTable(data) {
//     adminTableBody.innerHTML = "";

//     /* NO RECORD */
//     if (data.length === 0) {
//         adminTableBody.innerHTML = `
//             <tr>
//                 <td colspan="5" class="no-record">
//                     No Attendance Records Found
//                 </td>
//             </tr>
//         `;
//         return;
//     }

//     /* TABLE DATA */
//     data.slice().reverse().forEach(record => {
//         adminTableBody.innerHTML += `
//             <tr>
//                 <td>${record.name}</td>
//                 <td>${record.roll}</td>
//                 <td>${record.date}</td>
//                 <td>${record.time}</td>
//                 <td class="${record.status.toLowerCase()}">
//                     ${record.status}
//                 </td>
//             </tr>
//         `;
//     });

// }


// /* INITIAL LOAD */
// renderTable(attendanceData);

// /* SUMMARY COUNTS */
// function updateSummary(data) {
//     document.getElementById("totalRecords").innerText =
//         data.length;
//     const presentCount =
//         data.filter(r => r.status === "Present").length;
//     const absentCount =
//         data.filter(r => r.status === "Absent").length;
//     document.getElementById("presentCount").innerText =
//         presentCount;
//     document.getElementById("absentCount").innerText =
//         absentCount;
//     const percent = data.length
//         ? ((presentCount / data.length) * 100).toFixed(1)
//         : 0;
//     document.getElementById("attendancePercent").innerText =
//         percent + "%";
// }

// /* INITIAL SUMMARY */
// updateSummary(attendanceData);


// /* FILTER RECORDS */
// function filterRecords() {
//     const searchValue =
//         document.getElementById("searchStudent")
//             .value
//             .toLowerCase();
//     const selectedDate =
//         document.getElementById("filterDate").value;
//     const selectedStatus =
//         document.getElementById("statusFilter").value;
//     let filteredData = attendanceData.filter(record => {
//         /* NAME SEARCH */
//         const matchName =
//             record.name.toLowerCase()
//                 .includes(searchValue);

//                 /* DATE FILTER */
//         let matchDate = true;
//         if (selectedDate) {
//             const formattedDate =
//                 new Date(selectedDate).toLocaleDateString();
//             matchDate =
//                 record.date === formattedDate;
//         }

//         /* STATUS FILTER */
//         const matchStatus =
//             selectedStatus === "all" ||
//             record.status === selectedStatus;
//         return matchName && matchDate && matchStatus;
//     });

//     renderTable(filteredData);
//     updateSummary(filteredData);
// }

// /* LOGOUT */
// function logout() {

//     localStorage.removeItem("currentUser");

//     alert("Logged Out Successfully");

//     window.location.href = "login.html";
// }


/* CURRENT ADMIN */
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (currentUser && document.getElementById("teacherName")) {
    document.getElementById("teacherName").innerText = currentUser.fullName || currentUser.name || "Teacher";
}

let attendanceData = [];
const adminTableBody = document.getElementById("adminTableBody");

/* HELPER: Date ka 0 wala panga theek karne ke liye (e.g., 05/09/2024 instead of 5/9/2024) */
function getFormattedDate(dateObj) {
    const d = dateObj.getDate().toString().padStart(2, '0');
    const m = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const y = dateObj.getFullYear();
    return `${d}/${m}/${y}`;
}

/* RENDER TABLE */
function renderTable(data) {
    if (!adminTableBody) return;
    adminTableBody.innerHTML = "";

    if (data.length === 0) {
        adminTableBody.innerHTML = `<tr><td colspan="5" class="no-record" style="text-align:center; padding:20px;">No Attendance Records Found</td></tr>`;
        return;
    }

    data.forEach(record => {
        const isPresent = record.status === "Present";
        const statusColor = isPresent ? "#2ecc71" : "#e74c3c";
        const statusText = isPresent ? "Present ✅" : "Absent ❌";

        adminTableBody.innerHTML += `
            <tr>
                <td>${record.name}</td>
                <td>${record.roll}</td>
                <td>${record.date}</td>
                <td>${record.time}</td>
                <td style="font-weight:bold; color: ${statusColor}">${statusText}</td>
            </tr>
        `;
    });
}

/* SUMMARY COUNTS */
function updateSummary(totalStudentsCount, presentCount) {
    const absentCount = totalStudentsCount - presentCount;

    if (document.getElementById("totalRecords")) document.getElementById("totalRecords").innerText = totalStudentsCount;
    if (document.getElementById("presentCount")) document.getElementById("presentCount").innerText = presentCount;
    if (document.getElementById("absentCount")) document.getElementById("absentCount").innerText = absentCount;

    const percent = totalStudentsCount ? ((presentCount / totalStudentsCount) * 100).toFixed(1) : 0;
    if (document.getElementById("attendancePercent")) {
        document.getElementById("attendancePercent").innerText = percent + "%";
    }
}

/* 100% DYNAMIC FETCH (WITH BULLETPROOF MATCHING) */
function fetchLiveAttendance() {
    console.log("Fetching student list and attendance dynamically...");

    Promise.all([
        fetch("http://localhost:8080/students").then(res => res.json()),
        fetch("http://localhost:8080/attendance/all").then(res => res.json())
    ])
        .then(([allStudentsList, backendAttendance]) => {
            const presentMap = {};
            const todayStr = getFormattedDate(new Date()); // Exact Today's Date
            let totalUniquePresents = 0;

            // 1. Process Database Attendance (Today's presents only)
            backendAttendance.forEach(item => {
                if (item.student && item.student.enrollmentNumber) {
                    // Lowercase karke save kar rahe hain taaki case-sensitivity ki problem na aaye
                    const roll = item.student.enrollmentNumber.trim().toLowerCase();

                    let dateStr = "N/A";
                    let timeStr = "--:--";

                    if (Array.isArray(item.timeStamp)) {
                        const [year, month, day, hour = 0, minute = 0] = item.timeStamp;
                        const dateObj = new Date(year, month - 1, day, hour, minute);
                        dateStr = getFormattedDate(dateObj);
                        timeStr = dateObj.toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit', hour12: true });
                    } else if (item.timeStamp) {
                        const dateObj = new Date(item.timeStamp);
                        dateStr = getFormattedDate(dateObj);
                        timeStr = dateObj.toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit', hour12: true });
                    }

                    // Agar aaj ka record hai, toh use map me daalo (Duplicates automatically overwrite hoke 1 ban jayenge)
                    if (dateStr === todayStr) {
                        presentMap[roll] = { date: dateStr, time: timeStr, name: item.student.name };
                    }
                }
            });

            const finalAttendanceList = [];
            const processedRolls = new Set(); // Duplicates se bachne ke liye

            // 2. Main Student List ko Check Karo
            if (Array.isArray(allStudentsList)) {
                allStudentsList.forEach(student => {
                    const originalRoll = student.enrollmentNumber ? student.enrollmentNumber.trim() : "N/A";
                    const checkRoll = originalRoll.toLowerCase(); // Lowercase me check

                    if (checkRoll && !processedRolls.has(checkRoll)) {
                        processedRolls.add(checkRoll);

                        if (presentMap[checkRoll]) {
                            totalUniquePresents++;
                            finalAttendanceList.push({
                                name: student.name || presentMap[checkRoll].name || "Unknown",
                                roll: originalRoll,
                                date: presentMap[checkRoll].date,
                                time: presentMap[checkRoll].time,
                                status: "Present"
                            });
                        } else {
                            finalAttendanceList.push({
                                name: student.name || "Unknown",
                                roll: originalRoll,
                                date: todayStr,
                                time: "--:--",
                                status: "Absent"
                            });
                        }
                    }
                });
            }

            // 3. SAFETY CHECK: Agar koi baccha 'Student List' me nahi hai par usne aaj attendance mark ki hai
            Object.keys(presentMap).forEach(rollKey => {
                if (!processedRolls.has(rollKey)) {
                    totalUniquePresents++;
                    finalAttendanceList.push({
                        name: presentMap[rollKey].name || "Unknown Student",
                        roll: rollKey.toUpperCase(), // Display ke liye Capital kar do
                        date: presentMap[rollKey].date,
                        time: presentMap[rollKey].time,
                        status: "Present"
                    });
                }
            });

            // Present wale upar aur Absent wale neeche
            attendanceData = finalAttendanceList.sort((a, b) => {
                if (a.status === b.status) return 0;
                return a.status === "Present" ? -1 : 1;
            });

            renderTable(attendanceData);

            // Total Students me sab aayenge (DB wale + orphaned attendance records)
            updateSummary(attendanceData.length, totalUniquePresents);
        })
        .catch(err => {
            console.error("Master Fetch Error:", err);
            if (adminTableBody) {
                adminTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red; font-weight:bold;">Server Connection Error!</td></tr>`;
            }
        });
}

// Fire request
fetchLiveAttendance();

/* FILTER RECORDS */
function filterRecords() {
    const searchValue = document.getElementById("searchStudent") ? document.getElementById("searchStudent").value.toLowerCase() : "";
    const selectedDate = document.getElementById("filterDate") ? document.getElementById("filterDate").value : "";
    const selectedStatus = document.getElementById("statusFilter") ? document.getElementById("statusFilter").value : "all";

    let filteredData = attendanceData.filter(record => {
        const matchName = record.name.toLowerCase().includes(searchValue) || record.roll.toLowerCase().includes(searchValue);

        let matchDate = true;
        if (selectedDate) {
            // Dashboard ke filter date ko bhi same format me convert karo
            const d = new Date(selectedDate);
            const formattedDate = getFormattedDate(d);
            matchDate = record.date === formattedDate;
        }

        const matchStatus = selectedStatus === "all" || record.status.toLowerCase() === selectedStatus.toLowerCase();

        return matchName && matchDate && matchStatus;
    });

    renderTable(filteredData);
}

/* LOGOUT */
function logout() {
    localStorage.removeItem("currentUser");
    alert("Logged Out Successfully");
    window.location.href = "login.html";
}
