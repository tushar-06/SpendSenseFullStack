package com.spendsense.service;

import com.spendsense.model.Budget;
import com.spendsense.model.User;
import com.spendsense.repository.BudgetRepository;
import com.spendsense.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private UserRepository userRepository;

    public Budget saveOrUpdateBudget(Long userId, Budget budget) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        budget.setUser(user);
        // Find existing budget for this user and month
        Optional<Budget> existingBudget = budgetRepository.findByUserIdAndMonth(userId, budget.getMonth());
        
        if (existingBudget.isPresent()) {
            Budget b = existingBudget.get();
            // Accumulate: Add new amount to old amount
            b.setAmount(b.getAmount().add(budget.getAmount()));
            return budgetRepository.save(b);
        } else {
            // Create new
            return budgetRepository.save(budget);
        }
    }

    public List<Budget> getBudgetsByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return budgetRepository.findByUserOrderByMonthDesc(user);
    }

    public void deleteBudget(Long userId, Long budgetId) {
        Budget budget = budgetRepository.findById(budgetId)
                .orElseThrow(() -> new RuntimeException("Budget not found"));

        if (!budget.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        budgetRepository.delete(budget);
    }
}
