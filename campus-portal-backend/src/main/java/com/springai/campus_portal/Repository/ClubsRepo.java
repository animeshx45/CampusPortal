package com.springai.campus_portal.Repository;
import com.springai.campus_portal.Modals.Clubs;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClubsRepo extends JpaRepository<Clubs,Long> {
    List<Clubs> findByNameContainingIgnoreCase(String keyword);
}
