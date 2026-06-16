// Lottery Management Service
import { ref, get, set, update, remove, push } from "firebase/database";
import { database, auth } from "../firebase-config";
import AuthService from "./AuthService";

class LotteryService {
  /**
   * Create new lottery
   */
  static async createLottery(lotteryData) {
    try {
      const lotteryRef = push(ref(database, "lotteries"));
      const lotteryId = lotteryRef.key;

      await set(lotteryRef, {
        id: lotteryId,
        name: lotteryData.name,
        description: lotteryData.description,
        ticketPrice: lotteryData.ticketPrice,
        maxTickets: lotteryData.maxTickets,
        prizePool: lotteryData.prizePool,
        drawDate: lotteryData.drawDate,
        prizes: lotteryData.prizes || [],
        status: "active",
        ticketsSold: 0,
        winnersCount: 0,
        createdAt: new Date().toISOString(),
        createdBy: auth.currentUser.uid,
      });

      await AuthService.logActivity(
        auth.currentUser.uid,
        "CREATE_LOTTERY",
        `Created lottery: ${lotteryData.name}`
      );

      return lotteryId;
    } catch (error) {
      console.error("Create lottery error:", error.message);
      throw error;
    }
  }

  /**
   * Get all lotteries
   */
  static async getAllLotteries(limit = 100) {
    try {
      const lotteriesRef = ref(database, "lotteries");
      const snapshot = await get(lotteriesRef);

      if (!snapshot.exists()) {
        return [];
      }

      const lotteries = [];
      snapshot.forEach((child) => {
        lotteries.push(child.val());
      });

      return lotteries.slice(0, limit);
    } catch (error) {
      console.error("Get all lotteries error:", error.message);
      throw error;
    }
  }

  /**
   * Get lottery by ID
   */
  static async getLotteryById(lotteryId) {
    try {
      const lotteryRef = ref(database, `lotteries/${lotteryId}`);
      const snapshot = await get(lotteryRef);

      if (!snapshot.exists()) {
        throw new Error("Lottery not found");
      }

      return snapshot.val();
    } catch (error) {
      console.error("Get lottery error:", error.message);
      throw error;
    }
  }

  /**
   * Get lottery tickets
   */
  static async getLotteryTickets(lotteryId) {
    try {
      const ticketsRef = ref(database, `lottery_tickets/${lotteryId}`);
      const snapshot = await get(ticketsRef);

      if (!snapshot.exists()) {
        return [];
      }

      const tickets = [];
      snapshot.forEach((child) => {
        tickets.push({
          id: child.key,
          ...child.val(),
        });
      });

      return tickets;
    } catch (error) {
      console.error("Get lottery tickets error:", error.message);
      throw error;
    }
  }

  /**
   * Draw lottery winners
   */
  static async drawLotteryWinners(lotteryId) {
    try {
      const lottery = await this.getLotteryById(lotteryId);
      const tickets = await this.getLotteryTickets(lotteryId);

      if (lottery.status !== "active") {
        throw new Error("Lottery is not active");
      }

      if (tickets.length === 0) {
        throw new Error("No tickets sold for this lottery");
      }

      // Get prizes
      const prizes = lottery.prizes || [];
      const winners = [];
      const selectedTicketIds = new Set();

      // Select random winners for each prize
      for (const prize of prizes) {
        let randomIndex;
        let selectedTicket;

        // Ensure no duplicate winners
        do {
          randomIndex = Math.floor(Math.random() * tickets.length);
          selectedTicket = tickets[randomIndex];
        } while (selectedTicketIds.has(selectedTicket.id));

        selectedTicketIds.add(selectedTicket.id);

        const winner = {
          ticketId: selectedTicket.id,
          userId: selectedTicket.userId,
          prize: prize.name,
          amount: prize.amount,
          drawnAt: new Date().toISOString(),
        };

        winners.push(winner);

        // Add prize to user's balance
        const userRef = ref(database, `users/${selectedTicket.userId}`);
        const userSnapshot = await get(userRef);
        const currentBalance = userSnapshot.val()?.balance || 0;

        await update(userRef, {
          balance: currentBalance + prize.amount,
          totalWinnings: (userSnapshot.val()?.totalWinnings || 0) + prize.amount,
          updatedAt: new Date().toISOString(),
        });

        // Store winner record
        await set(ref(database, `lottery_winners/${lotteryId}/${selectedTicket.userId}`), winner);
      }

      // Update lottery status
      await update(ref(database, `lotteries/${lotteryId}`), {
        status: "completed",
        winnersCount: winners.length,
        drawnAt: new Date().toISOString(),
        drawnBy: auth.currentUser.uid,
      });

      await AuthService.logActivity(
        auth.currentUser.uid,
        "DRAW_LOTTERY",
        `Drew winners for lottery: ${lotteryId} - Winners: ${winners.length}`
      );

      return winners;
    } catch (error) {
      console.error("Draw lottery winners error:", error.message);
      throw error;
    }
  }

  /**
   * Get lottery statistics
   */
  static async getLotteryStatistics() {
    try {
      const lotteries = await this.getAllLotteries(1000);

      const stats = {
        totalLotteries: lotteries.length,
        activeLotteries: lotteries.filter((l) => l.status === "active").length,
        completedLotteries: lotteries.filter((l) => l.status === "completed").length,
        totalTicketsSold: lotteries.reduce((sum, l) => sum + l.ticketsSold, 0),
        totalPrizeDistributed: lotteries
          .filter((l) => l.status === "completed")
          .reduce((sum, l) => sum + l.prizePool, 0),
      };

      return stats;
    } catch (error) {
      console.error("Get lottery statistics error:", error.message);
      throw error;
    }
  }

  /**
   * Cancel lottery
   */
  static async cancelLottery(lotteryId, reason = "") {
    try {
      const lottery = await this.getLotteryById(lotteryId);
      const tickets = await this.getLotteryTickets(lotteryId);

      // Refund all ticket holders
      for (const ticket of tickets) {
        const userRef = ref(database, `users/${ticket.userId}`);
        const userSnapshot = await get(userRef);
        const currentBalance = userSnapshot.val()?.balance || 0;

        await update(userRef, {
          balance: currentBalance + ticket.ticketPrice,
          updatedAt: new Date().toISOString(),
        });
      }

      // Mark lottery as cancelled
      await update(ref(database, `lotteries/${lotteryId}`), {
        status: "cancelled",
        cancellationReason: reason,
        cancelledAt: new Date().toISOString(),
        cancelledBy: auth.currentUser.uid,
      });

      await AuthService.logActivity(
        auth.currentUser.uid,
        "CANCEL_LOTTERY",
        `Cancelled lottery: ${lotteryId} - Reason: ${reason}`
      );

      return {
        refundedCount: tickets.length,
        totalRefunded: tickets.length * lottery.ticketPrice,
      };
    } catch (error) {
      console.error("Cancel lottery error:", error.message);
      throw error;
    }
  }

  /**
   * Get lottery winners
   */
  static async getLotteryWinners(lotteryId) {
    try {
      const winnersRef = ref(database, `lottery_winners/${lotteryId}`);
      const snapshot = await get(winnersRef);

      if (!snapshot.exists()) {
        return [];
      }

      const winners = [];
      snapshot.forEach((child) => {
        winners.push({
          userId: child.key,
          ...child.val(),
        });
      });

      return winners;
    } catch (error) {
      console.error("Get lottery winners error:", error.message);
      throw error;
    }
  }
}

export default LotteryService;
