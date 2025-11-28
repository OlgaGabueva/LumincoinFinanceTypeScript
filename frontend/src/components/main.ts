import {Navigation} from "./navigation";
import {CustomHttp} from "../tokens/custom-http";
import config from "../tokens/config";

import {Chart} from "chart.js/auto";



export class Main {
    private arrayOfOperations;
    private arrayOfExpense;
    private arrayOfIncome;
    private arrayOfIncomeSorted;
    private arrayOfExpenseSorted;
    private myChart1 : any;
    private myChart2 : any;
    private buttonElement: HTMLElement | null;
    constructor() {


        new Navigation();


        this.arrayOfOperations = [];
        this.arrayOfExpense = [];
        this.arrayOfIncome = [];
        this.arrayOfIncomeSorted = [];
        this.arrayOfExpenseSorted = [];
        this.myChart1;
        this.myChart2;


        this.getOperations('today');
        this.buttonsLogic();

    }

    async getOperations(interval:string) {
        this.arrayOfOperations = [];
        try {
            const result = await CustomHttp.request(config.host + '/operations?period=' + interval, 'GET');
            if (result) {
                this.arrayOfOperations = result;
                this.prepareData();
            }
        } catch (error) {
            console.log(error);
        }
    }


    prepareData() {

        this.arrayOfExpense = [];
        this.arrayOfIncome = [];
        this.arrayOfIncomeSorted = [];
        this.arrayOfExpenseSorted = [];

        for (let i:number = 0; i < this.arrayOfOperations.length; i++) {
            (this.arrayOfOperations[i].type === 'expense') ? this.arrayOfExpense.push(this.arrayOfOperations[i]) : this.arrayOfIncome.push(this.arrayOfOperations[i])

        }

        if (this.arrayOfIncome.length > 0 ) {
            this.arrayOfIncomeSorted = [
                {
                    category: this.arrayOfIncome[0].category,
                    amount: this.arrayOfIncome[0].amount,
                }
            ];
            for (let i: number = 1; i < this.arrayOfIncome.length; i++) {
                let flag:boolean = false;
                for (let j:number = 0; j < this.arrayOfIncomeSorted.length; j++) {
                    if (this.arrayOfIncomeSorted[j].category === this.arrayOfIncome[i].category) {
                        this.arrayOfIncomeSorted[j].amount = this.arrayOfIncomeSorted[j].amount + this.arrayOfIncome[i].amount;
                        flag = true;
                    }
                }
                if (!flag) {
                    this.arrayOfIncomeSorted.push(
                        {
                            category: this.arrayOfIncome[i].category,
                            amount: this.arrayOfIncome[i].amount,
                        }
                    );
                }
            }

        }

       if  (this.arrayOfExpense.length > 0  ) {
           this.arrayOfExpenseSorted = [
               {
                   category: this.arrayOfExpense[0].category,
                   amount: this.arrayOfExpense[0].amount,
               }
           ];
           for (let i:number = 1; i < this.arrayOfExpense.length; i++) {
               let flag:boolean = false;
               for (let j: number = 0; j < this.arrayOfExpenseSorted.length; j++) {
                   if (this.arrayOfExpenseSorted[j].category === this.arrayOfExpense[i].category) {
                       this.arrayOfExpenseSorted[j].amount = this.arrayOfExpenseSorted[j].amount + this.arrayOfExpense[i].amount;
                       flag = true;
                   }
               }
               if (!flag) {
                   this.arrayOfExpenseSorted.push(
                       {
                           category: this.arrayOfExpense[i].category,
                           amount: this.arrayOfExpense[i].amount,
                       }
                   );
               }
           }
       }

        let place1: HTMLElement | null = document.getElementById('myChart1');
        let place2: HTMLElement | null = document.getElementById('myChart2');
        this.printDiagram(this.arrayOfIncomeSorted, place1,1);
        this.printDiagram(this.arrayOfExpenseSorted, place2,2);
    }

    getRandomColor() {
        let letters: string = '0123456789ABCDEF';
        let color: string = '#';
        for (let i:number = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }


    printDiagram(array, place, idChart) {

        let diagramLabels = [];
        let diagramData = [];
        let diagramColors = [];

        for (let i: number = 0; i < array.length; i++) {
            diagramLabels.push(array[i].category);
            diagramData.push(array[i].amount);
            let color = this.getRandomColor();
            diagramColors.push(color);
        }

        const data:any = {
            labels: diagramLabels,
            datasets: [
                {
                    data: diagramData,
                    backgroundColor: diagramColors,
                    hoverOffset: 4
                }
            ]
        };

        if (idChart === 1) {
            this.myChart1 = new Chart(
                place,
                {
                    type: 'pie',
                    data: data,
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                position: 'top',
                            }
                        }
                    },
                }
            );
        } else {
            this.myChart2 = new Chart(
                place,
                {
                    type: 'pie',
                    data: data,
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                position: 'top',
                            }
                        }
                    },
                }
            );

        }

    }


    buttonsLogic(): void {
        const that:this = this;

        this.buttonElement = document.getElementById('filterToday');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.add('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.myChart1.destroy();
            that.myChart2.destroy();

            let today: string |Date = new Date();
            let dd:string = String(today.getDate()).padStart(2, '0');
            let mm: string = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
            let yyyy: number = today.getFullYear();
            today = yyyy + '-' + mm + '-' + dd;
            console.log(today);

            that.getOperations('interval&dateFrom=' + today + '&dateTo=' + today);
        }

        this.buttonElement = document.getElementById('filterWeek');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.add('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.myChart1.destroy();
            that.myChart2.destroy();

            that.getOperations('week');
        }

        this.buttonElement = document.getElementById('filterMonth');
        if (this.buttonElement) {
            this.buttonElement.onclick = function () {
                document.getElementById('filterToday').classList.remove('active');
                document.getElementById('filterWeek').classList.remove('active');
                document.getElementById('filterMonth').classList.add('active');
                document.getElementById('filterYear').classList.remove('active');
                document.getElementById('filterAll').classList.remove('active');
                document.getElementById('filterInterval').classList.remove('active');

                that.myChart1.destroy();
                that.myChart2.destroy();

                that.getOperations('month');
            }
        }

        this.buttonElement = document.getElementById('filterYear');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.add('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.myChart1.destroy();
            that.myChart2.destroy();

            that.getOperations('year');
        }

        this.buttonElement = document.getElementById('filterAll');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.add('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.myChart1.destroy();
            that.myChart2.destroy();

            that.getOperations('all');
        }

        this.buttonElement = document.getElementById('filterInterval');
        if (this.buttonElement) {
            this.buttonElement.onclick = function () {
                document.getElementById('filterToday').classList.remove('active');
                document.getElementById('filterWeek').classList.remove('active');
                document.getElementById('filterMonth').classList.remove('active');
                document.getElementById('filterYear').classList.remove('active');
                document.getElementById('filterAll').classList.remove('active');
                document.getElementById('filterInterval').classList.add('active');

                that.myChart1.destroy();
                that.myChart2.destroy();

                let dateFrom: string = document.getElementById('IntervalDate1').innerText;
                let dateTo: string = document.getElementById('IntervalDate2').innerText;

                if ((dateFrom && dateTo) === '') {
                    alert('Необходимо корректно ввести даты!')
                }

                that.getOperations('interval&dateFrom=' + dateFrom + '&dateTo=' + dateTo);
            }
        }


    }

}