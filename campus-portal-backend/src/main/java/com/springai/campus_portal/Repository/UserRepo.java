package com.springai.campus_portal.Repository;
import com.springai.campus_portal.Modals.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepo extends JpaRepository<Users,String> {
    Users findByEmail(String email);

    void deleteByEmail(String email);

    Users findByPassword(String password);

    Users findByEmailIgnoreCase(String email);
}
