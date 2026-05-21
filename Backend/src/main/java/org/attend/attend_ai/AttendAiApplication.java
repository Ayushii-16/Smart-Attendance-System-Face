package org.attend.attend_ai;

import org.apache.logging.log4j.util.Strings;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin
@SpringBootApplication
@EnableScheduling
@EnableJpaRepositories(basePackages = "org.attend.attend_ai.attendRepo")
public class AttendAiApplication {

    public static void main(String[] args) {

        ApplicationContext context = SpringApplication.run(AttendAiApplication.class, args);
    }

}
