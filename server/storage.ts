import { 
  users, 
  type User, 
  type InsertUser,
  computers,
  type Computer,
  type InsertComputer,
  transactions,
  type Transaction,
  type InsertTransaction
} from "@shared/schema";
import fs from 'fs';
import path from 'path';
import { format } from 'date-fns';

// Interface for storage operations
export interface IStorage {
  // User operations (keeping as required by template)
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Computer operations
  getComputers(): Promise<Computer[]>;
  getComputerById(computerId: string): Promise<Computer | undefined>;
  createComputer(computer: InsertComputer): Promise<Computer>;
  updateComputerStatus(computerId: string, isAvailable: boolean): Promise<Computer | undefined>;
  
  // Transaction operations
  getTransactions(): Promise<Transaction[]>;
  getTransactionsByDate(date: Date): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Stats
  getComputerStats(): Promise<{ available: number, inUse: number, total: number }>;
  
  // Get latest transaction
  getLatestTransaction(): Promise<Transaction | undefined>;
}

// Implementation using in-memory storage with JSON file persistence
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private computers: Map<string, Computer>;
  private transactions: Transaction[];
  private dataFile: string;
  private currentUserId: number;
  private currentComputerId: number;
  private currentTransactionId: number;

  constructor() {
    this.users = new Map();
    this.computers = new Map();
    this.transactions = [];
    
    // Usa la ubicación del archivo de datos proporcionada por Electron o la ubicación predeterminada
    this.dataFile = process.env.DATA_FILE_PATH || path.join(process.cwd(), 'data.json');
    console.log('Using data file:', this.dataFile);
    
    this.currentUserId = 1;
    this.currentComputerId = 1;
    this.currentTransactionId = 1;
    
    // Load data from JSON file if it exists
    this.loadData();
  }

  // Load data from JSON file
  private loadData(): void {
    try {
      if (fs.existsSync(this.dataFile)) {
        const data = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        
        // Load users
        this.users = new Map();
        if (data.users) {
          data.users.forEach((user: User) => {
            this.users.set(user.id, user);
            this.currentUserId = Math.max(this.currentUserId, user.id + 1);
          });
        }
        
        // Load computers
        this.computers = new Map();
        if (data.computers) {
          data.computers.forEach((computer: Computer) => {
            this.computers.set(computer.computerId, computer);
            this.currentComputerId = Math.max(this.currentComputerId, computer.id + 1);
          });
        }
        
        // Load transactions
        this.transactions = [];
        if (data.transactions) {
          this.transactions = data.transactions.map((transaction: any) => ({
            ...transaction,
            timestamp: new Date(transaction.timestamp)
          }));
          if (this.transactions.length > 0) {
            const maxId = Math.max(...this.transactions.map(t => t.id));
            this.currentTransactionId = maxId + 1;
          }
        }
      } else {
        // Initialize with 30 computers if file doesn't exist
        this.initializeComputers();
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Initialize with 30 computers if there was an error
      this.initializeComputers();
    }
  }

  // Initialize with 30 computers
  private initializeComputers(): void {
    for (let i = 1; i <= 30; i++) {
      const computerId = `PC-${i.toString().padStart(3, '0')}`;
      const computer: Computer = {
        id: i,
        computerId,
        isAvailable: true,
        status: "operativo"
      };
      this.computers.set(computerId, computer);
    }
    this.currentComputerId = 31;
    this.saveData();
  }

  // Save data to JSON file
  private saveData(): void {
    try {
      const data = {
        users: Array.from(this.users.values()),
        computers: Array.from(this.computers.values()),
        transactions: this.transactions
      };
      fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  // USER OPERATIONS (keeping as required by template)
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    this.saveData();
    return user;
  }

  // COMPUTER OPERATIONS
  async getComputers(): Promise<Computer[]> {
    return Array.from(this.computers.values());
  }

  async getComputerById(computerId: string): Promise<Computer | undefined> {
    return this.computers.get(computerId);
  }

  async createComputer(insertComputer: InsertComputer): Promise<Computer> {
    const id = this.currentComputerId++;
    // Asegurarnos de que los campos tengan valores por defecto si no están presentes
    const computer: Computer = { 
      ...insertComputer, 
      id,
      isAvailable: insertComputer.isAvailable !== undefined ? insertComputer.isAvailable : true,
      status: insertComputer.status || "operativo"
    };
    this.computers.set(computer.computerId, computer);
    this.saveData();
    return computer;
  }

  async updateComputerStatus(computerId: string, isAvailable: boolean): Promise<Computer | undefined> {
    const computer = this.computers.get(computerId);
    if (computer) {
      computer.isAvailable = isAvailable;
      this.computers.set(computerId, computer);
      this.saveData();
    }
    return computer;
  }
  
  async updateComputerRepairStatus(computerId: string, status: string): Promise<Computer | undefined> {
    const computer = this.computers.get(computerId);
    if (computer) {
      computer.status = status;
      // Si está en reparación o fuera de servicio, no puede estar disponible
      if (status === "reparacion" || status === "fuera_servicio") {
        computer.isAvailable = false;
      }
      this.computers.set(computerId, computer);
      this.saveData();
    }
    return computer;
  }

  // TRANSACTION OPERATIONS
  async getTransactions(): Promise<Transaction[]> {
    // Sort by timestamp descending
    return [...this.transactions].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getTransactionsByDate(date: Date): Promise<Transaction[]> {
    const targetDate = format(date, 'yyyy-MM-dd');
    
    return this.transactions
      .filter(transaction => {
        const transactionDate = format(new Date(transaction.timestamp), 'yyyy-MM-dd');
        return transactionDate === targetDate;
      })
      .sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentTransactionId++;
    const transaction: Transaction = { 
      ...insertTransaction, 
      id, 
      timestamp: new Date() 
    };
    this.transactions.push(transaction);
    this.saveData();
    return transaction;
  }

  // STATS
  async getComputerStats(): Promise<{ 
    available: number, 
    inUse: number, 
    inRepair: number, 
    outOfService: number, 
    total: number 
  }> {
    const computers = Array.from(this.computers.values());
    const available = computers.filter(c => c.isAvailable && c.status === "operativo").length;
    const inRepair = computers.filter(c => c.status === "reparacion").length;
    const outOfService = computers.filter(c => c.status === "fuera_servicio").length;
    const total = computers.length;
    
    return {
      available,
      inUse: total - available - inRepair - outOfService,
      inRepair,
      outOfService,
      total
    };
  }

  // Get latest transaction
  async getLatestTransaction(): Promise<Transaction | undefined> {
    if (this.transactions.length === 0) return undefined;
    
    return this.transactions
      .sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0];
  }
}

export const storage = new MemStorage();
