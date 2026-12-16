import { Injectable } from '@angular/core';

@Injectable()
export class MoneyHelper {

      public static formatMoneyShortForm(amount: number): string {
            if (amount >= 1000000000) {
                  return '₦' + (amount / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
            }
            if (amount >= 1000000) {
                  return '₦' + (amount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
            }
            if (amount >= 1000) {
                  return '₦' + (amount / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
            }
            return '₦' + amount.toString();
      }

      public static formatMoney(amount: any): string {
            // Convert to number if it's a string or other types
            const numericAmount = Number(amount);
        
            // Check if the conversion resulted in a valid number
            if (isNaN(numericAmount)) {
                throw new TypeError('The provided amount is not a valid number');
            }
        
            // Format the number to two decimal places with commas and a leading minus sign
            const sign = numericAmount < 0 ? '-' : '';
            return sign + '₦' + Math.abs(numericAmount).toFixed(2).replace(/(\d)(?=(\d{3})+\.)/g, '$1,');
      }        

      public static formatToDecimal(amount: string): number {
            return parseFloat(amount.toString().replace(/[₦,]+/g, ""));
      }

      public static toMinorAmount(amount: number): number {
            return +(amount * 100).toFixed();
      }

      public static toMajorAmount(amount: any): any {
            if (amount !== 0 && (!amount || isNaN(amount))) {
                  return '';
            } else {
                  return (parseFloat(amount) / 100);
            }
      }

      public static normalizeInputValue = (val: string): number => {
            const normalizedValue = val.split(",").join("");  // Removes commas
            return parseFloat(normalizedValue);  // Ensures the result is a number
      };

      public static convertToK(num: any): string {
            if (num === 0) {
                return '0';  // Handle zero case
            } else if (!num) {
                return '';
            } else if (num < 1000) {
                return num.toString();
            } else if (num >= 1000 && num < 1000000) {
                return Math.floor(num / 1000) + 'K';  // Whole number for thousands
            } else if (num >= 1000000 && num < 1000000000) {
                return Math.floor(num / 1000000) + 'M';  // Whole number for millions
            } else if (num >= 1000000000 && num < 100000000000) {
                return Math.floor(num / 1000000000) + 'B';  // Whole number for billions
            } else {
                return Math.floor(num / 1000000000000) + 'T';  // Whole number for trillions
            }
        }
}
