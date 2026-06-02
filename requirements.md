Task:
Create a backend and frontend using typescript

Frontend:
    Mantine UI
    React.js
    React Router Dom
    Vite
    Axios

Backend:
    Node
    Express
    Typeorm
    postgresql
others:
    Dockerfile with postgresql db

System:
    Billing System
    - template support
    - create user, update, delete user
    - add, remove and edit the bill.
    - add, remove and edit the transactions

    Data Samples:
    ```
    {
        billing_id,
        user_id,
        // payments | transactions its a different table
        transactions: [
            {
                date,
                details/remarks,
                payment,
                method
            }
        ],
        // you can create more or less bills  | its a different table
        bills: [
            {
                date,
                table: [
                    {   
                        title,
                        type, // add or subtract or discount,
                        amount, // number , if its type is discount then its a percentage
                        quantity, // 1 default
                    }
                ],
                total: calculate the table data and 
            }
        ]
    }
    ```
