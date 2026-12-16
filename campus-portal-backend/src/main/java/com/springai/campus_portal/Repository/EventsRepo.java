package com.springai.campus_portal.Repository;

import com.springai.campus_portal.Modals.Events;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventsRepo extends JpaRepository<Events,Long> {
    List<Events> findByCategoryContaining(String category);
    boolean existsByName(String name);

    List<Events> findByNameContainingIgnoreCase(String keyword);
}
