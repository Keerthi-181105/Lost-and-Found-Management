package com.lostfound.lostfound.config;

import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.repository.ItemRepository;
import com.lostfound.lostfound.repository.PrivateClueRepository;
import com.lostfound.lostfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PrivateClueRepository privateClueRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Value("${app.admin.email:admin@lostfound.edu}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${app.admin.name:System Administrator}")
    private String adminName;

    public DataInitializer(UserRepository userRepository,
                           ItemRepository itemRepository,
                           PrivateClueRepository privateClueRepository,
                           PasswordEncoder passwordEncoder,
                           JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.privateClueRepository = privateClueRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // 0. Migrate legacy MySQL enum columns/values if upgrading from earlier schema
        try {
            jdbcTemplate.execute("ALTER TABLE items MODIFY COLUMN status VARCHAR(50) NOT NULL");
            jdbcTemplate.execute("UPDATE items SET status = 'AVAILABLE' WHERE status = 'OPEN'");
            jdbcTemplate.execute("UPDATE items SET status = 'CLAIM_SUBMITTED' WHERE status = 'CLAIM_PENDING'");
            jdbcTemplate.execute("ALTER TABLE claims MODIFY COLUMN status VARCHAR(50) NOT NULL");
            jdbcTemplate.execute("UPDATE users SET founder_id = CONCAT('FND-', 1000 + id) WHERE founder_id IS NULL OR founder_id = ''");
            jdbcTemplate.execute("UPDATE items i JOIN users u ON i.reporter_id = u.id SET i.founder_id = u.founder_id WHERE i.founder_id IS NULL OR i.founder_id = ''");
        } catch (Exception ignored) {
            // Safe to ignore if columns are already VARCHAR or tables are freshly created
        }
        // 1. Ensure Default Administrator
        String normalizedAdminEmail = adminEmail.trim().toLowerCase();
        User admin = userRepository.findByEmail(normalizedAdminEmail).orElseGet(() -> {
            User newAdmin = new User();
            newAdmin.setName(adminName);
            newAdmin.setEmail(normalizedAdminEmail);
            newAdmin.setPasswordHash(passwordEncoder.encode(adminPassword));
            newAdmin.setRole("ROLE_ADMIN");
            newAdmin.setFounderId("FND-ADMIN");
            return userRepository.save(newAdmin);
        });

        // 2. Ensure Sample Student User (Founder)
        User student = userRepository.findByEmail("student@college.edu").orElseGet(() -> {
            User newStudent = new User();
            newStudent.setName("Pooja Sharma");
            newStudent.setEmail("student@college.edu");
            newStudent.setPasswordHash(passwordEncoder.encode("Student@123"));
            newStudent.setRole("ROLE_USER");
            newStudent.setFounderId("FND-1025");
            return userRepository.save(newStudent);
        });

        // 3. Ensure Sample LostOne User
        User lostOne = userRepository.findByEmail("claimant@college.edu").orElseGet(() -> {
            User newLostOne = new User();
            newLostOne.setName("Rahul Verma");
            newLostOne.setEmail("claimant@college.edu");
            newLostOne.setPasswordHash(passwordEncoder.encode("Student@123"));
            newLostOne.setRole("ROLE_USER");
            newLostOne.setFounderId("FND-2048");
            return userRepository.save(newLostOne);
        });

        // 4. Seed Sample Items and Private Clues if catalog is empty
        if (itemRepository.count() == 0) {
            // LOST ITEM 1
            Item lost1 = new Item(
                    "Apple AirPods Pro (2nd Gen)",
                    "Electronics",
                    "White",
                    "Science Block - Physics Lab 2",
                    LocalDate.now().minusDays(2),
                    "Left near desk #4 during the morning lab session. White charging case with silicone lanyard.",
                    ItemType.LOST,
                    lostOne
            );
            itemRepository.save(lost1);

            // FOUND ITEM 1 with Private Clue
            Item found1 = new Item(
                    "Dell 65W USB-C Laptop Charger",
                    "Electronics",
                    "Black",
                    "Main Auditorium - Row F",
                    LocalDate.now().minusDays(3),
                    "Found plugged into the wall outlet after the guest symposium.",
                    ItemType.FOUND,
                    student
            );
            found1.setFounderId(student.getFounderId());
            Item savedFound1 = itemRepository.save(found1);
            PrivateClue clue1 = new PrivateClue(savedFound1, "Has initials 'P.K.' engraved into the power brick and a neon green cable tie.");
            privateClueRepository.save(clue1);
            savedFound1.addPrivateClue(clue1);

            // FOUND ITEM 2 with Private Clue
            Item found2 = new Item(
                    "Silver Casio Stainless Steel Watch",
                    "Jewelry & Watches",
                    "Silver",
                    "Sports Complex - Indoor Court Bench",
                    LocalDate.now().minusDays(2),
                    "Water-resistant sports wrist watch found near the court locker area.",
                    ItemType.FOUND,
                    student
            );
            found2.setFounderId(student.getFounderId());
            Item savedFound2 = itemRepository.save(found2);
            PrivateClue clue2 = new PrivateClue(savedFound2, "Engraved on the case back: 'Class of 2024 - Never Stop Dreaming'.");
            privateClueRepository.save(clue2);
            savedFound2.addPrivateClue(clue2);

            // FOUND ITEM 3 with Private Clue
            Item found3 = new Item(
                    "Texas Instruments TI-84 Plus CE Calculator",
                    "Electronics",
                    "Black",
                    "Mathematics Hall - Room 204",
                    LocalDate.now().minusDays(1),
                    "Found on the front podium desk after the Calculus mid-term exam.",
                    ItemType.FOUND,
                    student
            );
            found3.setFounderId(student.getFounderId());
            Item savedFound3 = itemRepository.save(found3);
            PrivateClue clue3 = new PrivateClue(savedFound3, "Slide cover has a holographic astronaut sticker inside and battery compartment has name written in pencil.");
            privateClueRepository.save(clue3);
            savedFound3.addPrivateClue(clue3);
        }
    }
}
