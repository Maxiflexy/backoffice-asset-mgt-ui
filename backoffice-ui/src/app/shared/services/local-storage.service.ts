import { Injectable } from '@angular/core';
/**
 * Created by Stephen on 15/08/2024.
 */

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private storeKeys: Array<any> = [];
  private store: any = {};

  public get(key: string): any {
    return localStorage.getItem(key);
  }

  public getSpecifics<T extends Record<string, any>>(
    model: new (data: any) => T
  ): T {
    const obj: any = {};
    const instance = new model({}); // Create an instance to get field names

    Object.keys(instance).forEach((key) => {
      const storedValue = localStorage.getItem(key);
      if (storedValue !== null) {
        try {
          // Check if the stored value looks like JSON (starts with '{', '[', '"', or is a number)
          if (/^[{"]|^-?\d+(\.\d+)?$/.test(storedValue)) {
            obj[key] = JSON.parse(storedValue); // Parse the JSON value
          } else {
            obj[key] = storedValue; // Treat as plain string
          }
        } catch (e) {
          console.warn(`Could not parse JSON for key: ${key}`, e);
          obj[key] = storedValue; // Fallback to the raw value
        }
      } else {
        obj[key] = instance[key]; // Use the default value from the instance
      }
    });

    return new model(obj); // Return a new instance of the model populated with values
  }

  public getAll(): any {
    const obj: any = {};
    this.storeKeys.forEach((key) => {
      obj[key] = localStorage.getItem(key);
    });

    return obj;
  }

  public save(key: string, value: any): boolean {
    localStorage.setItem(key, value);
    this.storeKeys.push(key);
    return true;
  }

public saveAll(obj: Record<string, unknown> = {}): boolean {
  for (const x in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, x)) {
      localStorage.setItem(x, JSON.stringify(obj[x]));
      this.storeKeys.push(x);
    }
  }
  return true;
}

  public deleteValue(key: any): boolean {
    localStorage.removeItem(key);
    return true;
  }

  public deleteSpecific<T extends Record<string, any>>(
    model: new (data: any) => T
  ): void {
    const instance = new model({}); // Create an instance to get field names
    Object.keys(instance).forEach((key) => {
      localStorage.removeItem(key);
    });
  }

  public deleteAll(): boolean {
    localStorage.clear();
    return true;
  }

  public clearAppLocalStorage() {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);

      // Check if the local storage item belongs to the current application
      if (key) {
        localStorage.removeItem(key);
      }
    }
  }

  public updateLocalStorageValue(
    key: string,
    propertyName: string,
    newValue: any
  ): void {
    // Retrieve the object from local storage
    const storedDataString = localStorage.getItem(key);

    if (storedDataString) {
      // Parse the retrieved JSON string into a JavaScript object
      const storedData = JSON.parse(storedDataString);

      // Update the value of the desired property in the object
      storedData[propertyName] = newValue;

      // Stringify the updated object back into JSON format
      const updatedDataString = JSON.stringify(storedData);

      // Store the updated JSON string back into local storage
      localStorage.setItem(key, updatedDataString);
    }
  }
}
