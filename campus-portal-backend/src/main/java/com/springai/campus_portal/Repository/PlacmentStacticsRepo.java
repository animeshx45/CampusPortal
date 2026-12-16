package com.springai.campus_portal.Repository;

import com.springai.campus_portal.Modals.PlacementsStactics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlacmentStacticsRepo extends JpaRepository<PlacementsStactics,Long> {

}
