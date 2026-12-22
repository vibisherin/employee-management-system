
package com.example.employee_management;

import com.example.employee_management.entity.UserAccount;
import com.example.employee_management.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createTestUsers(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            // ADMIN account
            if (userRepository.findByUsername("admin").isEmpty()) {

                UserAccount admin = new UserAccount();

                admin.setUsername("admin");
                admin.setEmail("admin@example.com");
                admin.setPassword(passwordEncoder.encode("Admin@123"));
                admin.setRole("ADMIN");
                admin.setActive(true);

                userRepository.save(admin);
                System.out.println("Test admin created!");
            }

            // MANAGER account
            if (userRepository.findByUsername("manager").isEmpty()) {

                UserAccount manager = new UserAccount();

                manager.setUsername("manager");
                manager.setEmail("manager@example.com");
                manager.setPassword(passwordEncoder.encode("Manager@123"));
                manager.setRole("MANAGER");
                manager.setActive(true);

                userRepository.save(manager);
                System.out.println("Test manager created!");
            }

            // EMPLOYEE account
            if (userRepository.findByUsername("employee").isEmpty()) {

                UserAccount employee = new UserAccount();

                employee.setUsername("employee");
                employee.setEmail("employee@example.com");
                employee.setPassword(passwordEncoder.encode("Employee@123"));
                employee.setRole("EMPLOYEE");
                employee.setActive(true);

                userRepository.save(employee);
                System.out.println("Test employee created!");
            }
        };
    }
}
