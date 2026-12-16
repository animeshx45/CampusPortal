package com.springai.campus_portal.Repository;
import com.springai.campus_portal.Modals.TPcell;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TPcellRepo extends JpaRepository<TPcell,Long> {
    List<TPcell> findByCompanyNameContainingIgnoreCase(String keyword);
}
