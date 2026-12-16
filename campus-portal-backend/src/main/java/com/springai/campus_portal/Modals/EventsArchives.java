package com.springai.campus_portal.Modals;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.EmbeddedTable;
import org.springframework.scheduling.annotation.EnableAsync;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class EventsArchives implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    private String category;
    private String venue;
    @Column(nullable = false)
    private LocalDateTime eventDate;
    private String posterUrl;
    private String registrationLink;
    @ManyToOne
    @JoinColumn(name = "club_id", nullable = true)
    private Clubs club;
}
