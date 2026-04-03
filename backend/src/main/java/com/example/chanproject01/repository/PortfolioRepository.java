package com.example.chanproject01.repository;

import com.example.chanproject01.entity.Portfolio;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {

    Page<Portfolio> findAllByOrderByIdDesc(Pageable pageable);
    Page<Portfolio> findByTitle(String title, Pageable pageable);
    Page<Portfolio> findByProjectType(Portfolio.ProjectType projectType, Pageable pageable);

}
