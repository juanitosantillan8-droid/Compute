import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertComputerSchema, insertTransactionSchema } from "@shared/schema";
import fs from 'fs';
import path from 'path';
import { fromZodError } from "zod-validation-error";
import { z } from "zod";
import ExcelJS from 'exceljs';

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all computers
  app.get("/api/computers", async (req, res) => {
    try {
      const computers = await storage.getComputers();
      res.json(computers);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving computers" });
    }
  });

  // Get computer by ID
  app.get("/api/computers/:id", async (req, res) => {
    try {
      const computerId = req.params.id;
      const computer = await storage.getComputerById(computerId);
      
      if (!computer) {
        return res.status(404).json({ message: "Computer not found" });
      }
      
      res.json(computer);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving computer" });
    }
  });

  // Create a new computer
  app.post("/api/computers", async (req, res) => {
    try {
      const validatedData = insertComputerSchema.parse(req.body);
      const computer = await storage.createComputer(validatedData);
      res.status(201).json(computer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: "Error creating computer" });
    }
  });

  // Process QR code scan - check in/out a computer
  app.post("/api/scan", async (req, res) => {
    try {
      const { computerId } = req.body;
      
      if (!computerId) {
        return res.status(400).json({ message: "Computer ID is required" });
      }
      
      const computer = await storage.getComputerById(computerId);
      
      if (!computer) {
        return res.status(404).json({ message: "Computer not found" });
      }
      
      // No permitir retirar computadoras en reparación o fuera de servicio
      if (computer.status === "reparacion" || computer.status === "fuera_servicio") {
        return res.status(400).json({ 
          message: `Esta computadora no está disponible. Estado actual: ${
            computer.status === "reparacion" ? "En reparación" : "Fuera de servicio"
          }` 
        });
      }
      
      // Toggle the computer's availability status
      const newStatus = !computer.isAvailable;
      await storage.updateComputerStatus(computerId, newStatus);
      
      // Create a transaction record
      const transaction = await storage.createTransaction({
        computerId,
        action: newStatus ? "check-in" : "check-out",
        status: newStatus ? "available" : "in-use"
      });
      
      res.json({ 
        computer: { ...computer, isAvailable: newStatus },
        transaction 
      });
    } catch (error) {
      res.status(500).json({ message: "Error processing scan" });
    }
  });
  
  // Actualizar el estado de reparación de una computadora
  app.post("/api/computers/:id/repair-status", async (req, res) => {
    try {
      const computerId = req.params.id;
      const { status } = req.body;
      
      if (!status || !["operativo", "reparacion", "fuera_servicio"].includes(status)) {
        return res.status(400).json({ 
          message: "Estado no válido. Debe ser 'operativo', 'reparacion' o 'fuera_servicio'." 
        });
      }
      
      const computer = await storage.getComputerById(computerId);
      
      if (!computer) {
        return res.status(404).json({ message: "Computadora no encontrada" });
      }
      
      // Actualizar el estado de reparación
      const updatedComputer = await storage.updateComputerRepairStatus(computerId, status);
      
      // Crear un registro de transacción para el cambio de estado
      await storage.createTransaction({
        computerId,
        action: "repair-status-change",
        status: status
      });
      
      res.json(updatedComputer);
    } catch (error) {
      res.status(500).json({ message: "Error al actualizar el estado de reparación" });
    }
  });

  // Get all transactions
  app.get("/api/transactions", async (req, res) => {
    try {
      const dateFilter = req.query.date as string;
      
      let transactions;
      if (dateFilter) {
        const filterDate = new Date(dateFilter);
        transactions = await storage.getTransactionsByDate(filterDate);
      } else {
        transactions = await storage.getTransactions();
      }
      
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving transactions" });
    }
  });

  // Get computer stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getComputerStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving stats" });
    }
  });

  // Get latest transaction
  app.get("/api/latest-transaction", async (req, res) => {
    try {
      const transaction = await storage.getLatestTransaction();
      res.json(transaction || null);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving latest transaction" });
    }
  });

  // Export transactions to CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      
      if (transactions.length === 0) {
        return res.status(404).json({ message: "No transactions to export" });
      }
      
      // Create CSV content
      let csvContent = "ID,Computer ID,Timestamp,Action,Status\n";
      
      transactions.forEach(transaction => {
        const formattedTimestamp = new Date(transaction.timestamp).toLocaleString();
        csvContent += `${transaction.id},${transaction.computerId},"${formattedTimestamp}",${transaction.action},${transaction.status}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
      res.send(csvContent);
    } catch (error) {
      res.status(500).json({ message: "Error exporting to CSV" });
    }
  });

  // Export transactions to Excel
  app.get("/api/export/excel", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      
      if (transactions.length === 0) {
        return res.status(404).json({ message: "No transactions to export" });
      }
      
      // Create a new Excel workbook
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Transactions');
      
      // Add headers
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Computer ID', key: 'computerId', width: 15 },
        { header: 'Timestamp', key: 'timestamp', width: 20 },
        { header: 'Action', key: 'action', width: 15 },
        { header: 'Status', key: 'status', width: 15 }
      ];
      
      // Add rows
      transactions.forEach(transaction => {
        worksheet.addRow({
          id: transaction.id,
          computerId: transaction.computerId,
          timestamp: new Date(transaction.timestamp).toLocaleString(),
          action: transaction.action,
          status: transaction.status
        });
      });
      
      // Set response headers
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');
      
      // Write to response
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      res.status(500).json({ message: "Error exporting to Excel" });
    }
  });

  // Generate QR codes for all computers
  app.get("/api/qrcodes", async (req, res) => {
    try {
      const computers = await storage.getComputers();
      res.json(computers.map(computer => ({
        id: computer.id,
        computerId: computer.computerId
      })));
    } catch (error) {
      res.status(500).json({ message: "Error retrieving QR codes" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
