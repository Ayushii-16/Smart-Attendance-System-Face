package org.attend.attend_ai.attendService;

import org.attend.attend_ai.attendRepo.AttendanceRepo;
import org.attend.attend_ai.attendRepo.CourseRepo;
import org.attend.attend_ai.attendRepo.StudentRepo;
import org.attend.attend_ai.model.Attendance;
import org.attend.attend_ai.model.Course;
import org.attend.attend_ai.model.Student;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AttendanceService {

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    AttendanceRepo attendanceRepo;

    @Autowired
    private StudentRepo studentRepo;

    @Autowired
    private CourseRepo courseRepo;

    public void saveAttendance(String enrollmentNumber, String courseId) {

        Student student = studentRepo.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new RuntimeException("student not found"));

        Course course = courseRepo.findById(Integer.valueOf(courseId))
                .orElseThrow(() -> new RuntimeException("course not found"));

        Attendance attendance = new Attendance();
        attendance.setStudent(student);
        attendance.setCourse(course);
        attendance.setTimeStamp(LocalDateTime.now());
        attendance.setStatus("PRESENT");

        attendanceRepo.save(attendance);
    }

    public List<Attendance> getAllAttendance() {
        return attendanceRepo.findAll();
    }

    public List<Attendance> getStudentAttendance(String enrollmentNumber) {
        return attendanceRepo.findByStudent_EnrollmentNumber(enrollmentNumber);
    }

    public List<Attendance> getCourseAttendance(String enrollmentNumber, int courseId) {
        return attendanceRepo.findByStudent_EnrollmentNumberAndCourse_CourseId(enrollmentNumber, courseId);
    }

    public List<Attendance> getCourseAllAttendance(int courseId) {
        return attendanceRepo.findByCourse_CourseId(courseId);
    }

    public List<Attendance> getAttendanceByDate(String date) {
        LocalDate localDate = LocalDate.parse(date);
        LocalDateTime start = localDate.atStartOfDay();
        LocalDateTime end = localDate.atTime(23, 59, 59);
        return attendanceRepo.findByTimeStampBetween(start, end);
    }

    public boolean isAttendanceAlreadyMarked(String enrollmentNumber, int courseId) {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.atTime(23, 59, 59);

        List<Attendance> todayAttendance = attendanceRepo
                .findByStudent_EnrollmentNumberAndCourse_CourseIdAndTimeStampBetween(
                        enrollmentNumber, courseId, start, end);

        return !todayAttendance.isEmpty();
    }

    @Scheduled(cron = "0 30 11 * * THU")
    public void processN8nAlerts() {

        String n8nWebhookUrl = "http://localhost:5678/webhook/dcab2f4d-331b-4a5e-82c5-17ec1ff474cb";

        List<Student> students = studentRepo.findAll();

        for (Student student : students) {
            List<Attendance> records = attendanceRepo.findByStudent_EnrollmentNumber(student.getEnrollmentNumber());

            int totalClassesScheduled = 50;

            long attendedCount = records.stream()
                    // .filter(a -> "Present".equalsIgnoreCase(a.getStatus()))
                    .filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()))
                    .count();

            double percentage = ((double) attendedCount / totalClassesScheduled) * 100;

            if (percentage < 75.0) {
                int required = (int) Math.ceil((0.75 * totalClassesScheduled - attendedCount) / 0.25);

                Map<String, Object> payload = new HashMap<>();
                payload.put("email", student.getEmail());
                payload.put("attendance", Math.round(percentage * 100.0) / 100.0);
                payload.put("name", student.getName());
                payload.put("details", attendedCount + "/" + totalClassesScheduled);
                payload.put("required", Math.max(0, required));
                try {
                    restTemplate.postForObject(n8nWebhookUrl, payload, String.class);
                    System.out.println("Alert sent for : " + student.getName());

                } catch (Exception e) {
                    System.err.println("Could not connect to n8n for student : " + student.getName());
                }
            }
        }
    }
}
