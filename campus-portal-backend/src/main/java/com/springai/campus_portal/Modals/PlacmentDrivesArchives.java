package com.springai.campus_portal.Modals;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlacmentDrivesArchives  implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String companyName;
    private String jobRole;
    private Double packageLpa;
    private Double minCgpa;
    @Column(columnDefinition = "TEXT")
    private String allowedBranches;
    private LocalDateTime deadline;
    @Column(columnDefinition = "TEXT")
    private String applyLink;
    @Column(columnDefinition = "TEXT")
    private String companyPosterUrl;
    @ManyToOne
    @JoinColumn(name = "posted_by", nullable = false)
    private Users postedBy;
}
