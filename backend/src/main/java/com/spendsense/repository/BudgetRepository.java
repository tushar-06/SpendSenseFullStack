package com.spendsense.repository;

import com.spendsense.model.Budget;
import com.spendsense.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserOrderByMonthDesc(User user);
    Optional<Budget> findByUserAndMonth(User user, String month);
    Optional<Budget> findByUserIdAndMonth(Long userId, String month);
}
