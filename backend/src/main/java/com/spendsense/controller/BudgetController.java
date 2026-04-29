package com.spendsense.controller;

import com.spendsense.model.Budget;
import com.spendsense.payload.response.MessageResponse;
import com.spendsense.security.UserDetailsImpl;
import com.spendsense.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    @Autowired
    private BudgetService budgetService;

    private Long getUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        return userDetails.getId();
    }

    @GetMapping
    public ResponseEntity<List<Budget>> getAllBudgets(@RequestParam(required = false) String month) {
        if (month != null && !month.trim().isEmpty()) {
            return ResponseEntity.ok(budgetService.getBudgetsByUser(getUserId()).stream()
                    .filter(b -> month.equals(b.getMonth()))
                    .toList());
        }
        return ResponseEntity.ok(budgetService.getBudgetsByUser(getUserId()));
    }

    @PostMapping
    public ResponseEntity<Budget> saveOrUpdateBudget(@Valid @RequestBody Budget budget) {
        Budget savedBudget = budgetService.saveOrUpdateBudget(getUserId(), budget);
        System.out.println("Saved Budget: " + savedBudget);
        return ResponseEntity.ok(savedBudget);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(getUserId(), id);
        return ResponseEntity.ok(new MessageResponse("Budget deleted successfully"));
    }
}
