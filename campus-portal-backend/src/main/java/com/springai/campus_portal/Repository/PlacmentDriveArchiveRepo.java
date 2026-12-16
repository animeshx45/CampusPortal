package com.springai.campus_portal.Repository;

import com.springai.campus_portal.Modals.PlacmentDrivesArchives;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.RequestBody;
@Repository
public interface PlacmentDriveArchiveRepo extends JpaRepository<PlacmentDrivesArchives,Long> {
}
