package com.springai.campus_portal.Modals;
import com.springai.campus_portal.Enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Users  implements Serializable {
    private String name;
    @Id
    private String email;
    private String password;
    private String branch;
    private Double cgpa;
    @Enumerated(EnumType.STRING)
    private Role role = Role.STUDENT;
    private Long graduation_year;
    private String ProfilePictureUrl;
}
