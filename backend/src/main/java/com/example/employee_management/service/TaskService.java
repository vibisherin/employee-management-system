
package com.example.employee_management.service;

import com.example.employee_management.entity.Task;
import com.example.employee_management.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Arrays;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // Get all tasks
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    // Get task by ID
    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Task not found with ID: " + id));
    }

    // Create task
    public Task createTask(Task task) {
        return taskRepository.save(task);
    }

    // Update task
    public Task updateTask(Long id, Task updatedTask) {
        Task existingTask = getTaskById(id);

        existingTask.setTitle(updatedTask.getTitle());
        existingTask.setDescription(updatedTask.getDescription());
        existingTask.setPriority(updatedTask.getPriority());
        existingTask.setStatus(updatedTask.getStatus());
        existingTask.setDueDate(updatedTask.getDueDate());
        existingTask.setProject(updatedTask.getProject());
        existingTask.setAssignedEmployee(updatedTask.getAssignedEmployee());

        return taskRepository.save(existingTask);
    }

    // Update task status
    public Task updateTaskStatus(Long id, String status) {

        if (!Arrays.asList("To Do", "In Progress", "Completed")
                .contains(status)) {
            throw new IllegalArgumentException("Invalid task status");
        }

        Task existingTask = getTaskById(id);

        existingTask.setStatus(status);

        return taskRepository.save(existingTask);
    }

    // Delete task
    public void deleteTask(Long id) {
        Task task = getTaskById(id);
        taskRepository.delete(task);
    }
}
