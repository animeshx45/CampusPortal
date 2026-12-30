package com.springai.campus_portal.Repository;

import com.springai.campus_portal.Modals.PlacmentBrochure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlacmentBrochureRepo extends JpaRepository<PlacmentBrochure ,Long> {
}
