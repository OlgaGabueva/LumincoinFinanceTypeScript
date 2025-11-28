import {Navigation} from "./navigation";
import {CustomHttp} from "../tokens/custom-http";
import config from "../tokens/config";
import {BalanceType} from "../types/balance-response.type";
import {OperationResponseType} from "../types/operation-response.type";
import {ErrorResponseType} from "../types/error-response.type";
import {GetCategoryResponseType} from "../types/getcategory-response.type";

export class Operations {

    private arrayOfOperations: OperationResponseType[] = [];
    private arrayOfCatageroiesExpence: GetCategoryResponseType[];
    private arrayOfCatagoriesIncome: GetCategoryResponseType[];

    private idEditElement: number;
    private operation: OperationResponseType | null = null ;
    private buttonElement: HTMLElement| HTMLCollection | null;
    private tableBody: HTMLElement| null;
    private EditElement: number | null;
    private selectElement: HTMLElement | null;




    constructor() {

        new Navigation('');

        this.getOperations('today');
        this.buttonsLogic();
    }

    async getOperations(interval: string |undefined): Promise<void> {

        try {
            const result: OperationResponseType[] = await CustomHttp.request(config.host + '/operations?period=' + interval, 'GET');
            if (result) {
                if (interval === undefined) {
                    document.getElementById('filterToday').classList.add('active');
                    document.getElementById('filterWeek').classList.remove('active');
                    document.getElementById('filterMonth').classList.remove('active');
                    document.getElementById('filterYear').classList.remove('active');
                    document.getElementById('filterAll').classList.remove('active');
                    document.getElementById('filterInterval').classList.remove('active');
                }
                this.arrayOfOperations = result;
                console.log(this.arrayOfOperations);
                this.printTable();
                this.getBalance();
            }
        } catch (error) {
            console.log(error);
        }
    }

    async deleteOperation(idEditElement: number): Promise<void> {
        try {
            const result : ErrorResponseType = await CustomHttp.request(config.host + '/operations/' + idEditElement, 'DELETE');
            if (result) {
                this.getOperations('');
            }
        } catch (error) {
            console.log(error);
        }
    }


    async getOperation(idEditElement: number): Promise<void> {
        try {
            const result :OperationResponseType = await CustomHttp.request(config.host + '/operations/' + idEditElement, 'GET');
            if (result) {
                this.operation = result;
                console.log(this.operation);

                document.getElementById('rightPartMainBox').className = 'none';
                document.getElementById('editBox').className = 'grid';

                if (this.operation.type === 'expense') {
                    document.getElementById('editType').innerText = 'Расход';
                    await this.getCategoriesExpense();
                    document.getElementById('editCategory').innerText = this.operation.category;
                }
                if (this.operation.type === 'income') {
                    document.getElementById('editType').innerText = 'Доход';
                    await this.getCategoriesIncome();
                    document.getElementById('editCategory').innerText = this.operation.category;
                }

                document.getElementById('editSum').innerText = String(this.operation.amount);
                document.getElementById('editDate').innerText= this.operation.date;
                document.getElementById('editComment').innerText = this.operation.comment;
            }
        } catch (error) {
            console.log(error);
        }
    }

    async getCategoriesIncome(): Promise<void> {
        try {
            const result: GetCategoryResponseType[] = await CustomHttp.request(config.host + '/categories/income', 'GET');
            if (result) {
                document.getElementById('editCategory').innerHTML = '';
                document.getElementById('createCategory').innerHTML = '';
                this.arrayOfCatagoriesIncome = result;
                console.log(this.arrayOfCatagoriesIncome);
                for (let i: number = 0; i < this.arrayOfCatagoriesIncome.length; i++) {
                    const selectIncome: HTMLOptionElement = document.createElement('option');
                    selectIncome.value = this.arrayOfCatagoriesIncome[i].title;
                    selectIncome.innerText = this.arrayOfCatagoriesIncome[i].title;
                    document.getElementById('editCategory').appendChild(selectIncome);

                    const selectIncome2: HTMLOptionElement = document.createElement('option');
                    selectIncome2.value = this.arrayOfCatagoriesIncome[i].title;
                    selectIncome2.innerText = this.arrayOfCatagoriesIncome[i].title;
                    document.getElementById('createCategory').appendChild(selectIncome2);
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

     async getCategoriesExpense(): Promise<void> {
        try {
            const result: GetCategoryResponseType[] = await CustomHttp.request(config.host + '/categories/expense', 'GET');
            if (result) {
                document.getElementById('editCategory').innerHTML = '';
                document.getElementById('createCategory').innerHTML = '';
                this.arrayOfCatageroiesExpence = result;
                console.log(this.arrayOfCatageroiesExpence);
                for (let i: number = 0; i < this.arrayOfCatageroiesExpence.length; i++) {
                    const selectExpense: HTMLOptionElement = document.createElement('option');
                    selectExpense.value = this.arrayOfCatageroiesExpence[i].title;
                    selectExpense.innerText = this.arrayOfCatageroiesExpence[i].title;
                    selectExpense.setAttribute( 'name', 'optionExpence');
                    document.getElementById('editCategory').appendChild(selectExpense);

                    const selectExpense2: HTMLOptionElement = document.createElement('option');
                    selectExpense2.value = this.arrayOfCatageroiesExpence[i].title;
                    selectExpense2.innerText = this.arrayOfCatageroiesExpence[i].title;
                    selectExpense2.setAttribute( 'name', 'optionExpence');
                    document.getElementById('createCategory').appendChild(selectExpense2);
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

    async updateOperation(editId:number, editType:string, editCategory:string,
                          editSum:number, editDate:string, editComment:string): Promise<void> {

        let CategoryId : number;

        if (editType === 'expense') {
            try {
                const result : GetCategoryResponseType[] = await CustomHttp.request(config.host + '/categories/expense', 'GET');
                if (result) {
                    for (let i = 0; i < result.length; i++) {

                        if (result[i].title === editCategory) {
                           CategoryId =  result[i].id;
                       }
                    }
                }
            } catch (error) {
                console.log(error);
            }
        } else {
            try {
                const result: GetCategoryResponseType[]  = await CustomHttp.request(config.host + '/categories/income', 'GET');
                if (result) {
                    for (let i = 0; i < result.length; i++) {
                        if (result[i].title === editCategory) {
                            CategoryId =  result[i].id;
                        }
                    }
                }
            } catch (error) {
                console.log(error);
            }
        }

        try {
            const result = await CustomHttp.request(config.host + '/operations/' + editId,'PUT',
                {
                    type: editType,
                    amount: editSum,
                    date: editDate,
                    comment: editComment,
                    category_id: CategoryId,

                });
        } catch (error) {
            console.log(error);
            return;
        }

        document.getElementById('editBox').className = 'none';
        document.getElementById('rightPartMainBox').className = 'grid';
        this.getOperations('');

    }

    async createOperation( createType:string, createCategory:string, createSum:number,
                           createDate:string, createComment:string): Promise<void> {

        let CategoryId: number;

        if (createType === 'expense') {
            try {
                const result: GetCategoryResponseType[] = await CustomHttp.request(config.host + '/categories/expense', 'GET');
                if (result) {
                    for (let i = 0; i < result.length; i++) {
                        if (result[i].title === createCategory) {
                           CategoryId =  result[i].id;
                       }
                    }
                }
            } catch (error) {
                console.log(error);
            }
        } else {
            try {
                const result = await CustomHttp.request(config.host + '/categories/income', 'GET');
                if (result) {
                    for (let i = 0; i < result.length; i++) {
                        if (result[i].title === createCategory) {
                            CategoryId =  result[i].id;
                        }
                    }
                }
            } catch (error) {
                console.log(error);
            }
        }

        try {
            const result = await CustomHttp.request(config.host + '/operations','POST',
                {
                    type: createType,
                    amount: createSum,
                    date: createDate,
                    comment: createComment,
                    category_id: CategoryId,

                });
        } catch (error) {
            console.log(error);
            return;
        }

        document.getElementById('createBox').className = 'none';
        document.getElementById('rightPartMainBox').className = 'grid';
        this.getOperations('');

    }

    async getBalance(): Promise<void> {

        try {
            const result : BalanceType = await CustomHttp.request(config.host + '/balance','GET' );
            if (result) {

                document.getElementById('balance').innerText = '$';
                document.getElementById('balance').innerText = String(result.balance) ;
            }
        } catch (error) {
            console.log(error);
        }
    }


    printTable() {

        this.tableBody = document.getElementById('table-body');
        this.tableBody.innerHTML = '';


        for (let i: number = 0; i < this.arrayOfOperations.length; i++) {

            const index: number = i + 1;

            const tableLine: HTMLElement = document.createElement('tr');

            const tableNumber: HTMLElement = document.createElement('td');
            tableNumber.innerText = index.toString();

            const tableType: HTMLElement = document.createElement('td');
            const innerText: string = this.arrayOfOperations[i].type;
            if (innerText === 'expense') {
                tableType.setAttribute("style", "color:red");
                tableType.innerText = 'Расход';
            } else {
                tableType.setAttribute("style", "color:#198754");
                tableType.innerText = 'Доход';
            }


            const tableCategory: HTMLElement = document.createElement('td');
            tableCategory.innerText = this.arrayOfOperations[i].category;

            const tableSum: HTMLElement = document.createElement('td');
            tableSum.innerText = this.arrayOfOperations[i].amount.toString() + ' $';

            const tableDate: HTMLElement = document.createElement('td');
            tableDate.innerText = this.arrayOfOperations[i].date;

            const tableComment: HTMLElement = document.createElement('td');
            tableComment.innerText = this.arrayOfOperations[i].comment;

            const tableEditButtonSpace: HTMLElement = document.createElement('td');
            const tableEditButton: HTMLElement = document.createElement('button');
            tableEditButton.className = 'table-edit-button';
            const tableEditImg: HTMLImageElement = document.createElement('img');
            tableEditImg.setAttribute("src", "../styles/static/images/edit.png");


            const tableDeleteButtonSpace: HTMLElement = document.createElement('td');
            const tableDeleteButton: HTMLButtonElement = document.createElement('button');
            tableDeleteButton.className = 'table-delete-button';
            const tableDeleteImg: HTMLImageElement = document.createElement('img');
            tableDeleteImg.setAttribute("src", "../styles/static/images/trash.png");


            tableLine.appendChild(tableNumber);
            tableLine.appendChild(tableType);
            tableLine.appendChild(tableCategory);
            tableLine.appendChild(tableSum);
            tableLine.appendChild(tableDate);
            tableLine.appendChild(tableComment);

            tableLine.appendChild(tableEditButtonSpace);
            tableEditButtonSpace.appendChild(tableEditButton);
            tableEditButton.appendChild(tableEditImg);

            tableLine.appendChild(tableDeleteButtonSpace);
            tableDeleteButtonSpace.appendChild(tableDeleteButton);
            tableDeleteButton.appendChild(tableDeleteImg);

            this.tableBody.appendChild(tableLine);

        }

        this.buttonsLogic();

    }

    buttonsLogic(): void {
        const that: this = this;

        this.buttonElement = document.getElementById('filterToday');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.add('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            let today: Date = new Date();
            let dd: string = String(today.getDate()).padStart(2, '0');
            let mm: string = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
            let yyyy: string = String (today.getFullYear());
            let todayString: string = yyyy + '-'+ mm + '-' + dd;
            console.log(todayString);

            that.getOperations('interval&dateFrom=' + todayString + '&dateTo=' + todayString);
        }

        this.buttonElement = document.getElementById('filterWeek');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.add('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.getOperations('week');
        }

        this.buttonElement = document.getElementById('filterMonth');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.add('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

            that.getOperations('month');
        }

        this.buttonElement = document.getElementById('filterYear');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.add('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.remove('active');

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

            that.getOperations('all');
        }

        this.buttonElement = document.getElementById('filterInterval');
        this.buttonElement.onclick = function () {
            document.getElementById('filterToday').classList.remove('active');
            document.getElementById('filterWeek').classList.remove('active');
            document.getElementById('filterMonth').classList.remove('active');
            document.getElementById('filterYear').classList.remove('active');
            document.getElementById('filterAll').classList.remove('active');
            document.getElementById('filterInterval').classList.add('active');

            let dateFrom: string = document.getElementById('IntervalDate1').innerText;
            let dateTo: string = document.getElementById('IntervalDate2').innerText;

            if ((dateFrom&&dateTo) === '') {
                alert('Необходимо корректно ввести даты!')
            }

            that.getOperations('interval&dateFrom=' +dateFrom+ '&dateTo=' +dateTo);
        }


        this.buttonElement = document.getElementsByClassName('table-edit-button');
        for (let i = 0; i < this.buttonElement.length; i++) {
            (this.buttonElement[i] as HTMLElement).onclick = function () {
                that.EditElement = i;
                const idEditElement: number = that.arrayOfOperations[that.EditElement].id;
                that.getOperation(idEditElement);
            }
        }

        this.selectElement = document.getElementById('editType');
        this.selectElement.onchange= function () {
            console.log (document.getElementById('editType').innerText);
            if (document.getElementById('editType')?.innerText === 'Расход' ) {
                that.getCategoriesExpense();
            } else {
                that.getCategoriesIncome();
            }
        }

        this.selectElement = document.getElementById('createType');
        this.selectElement.onchange= function () {
            console.log (document.getElementById('createType').innerText);
            if (document.getElementById('createType').innerText === 'Расход' ) {
                that.getCategoriesExpense();
            } else {
                that.getCategoriesIncome();
            }
        }


        this.buttonElement = document.getElementsByClassName('table-delete-button');
        for (let i = 0; i < this.buttonElement.length; i++) {
            (this.buttonElement[i] as HTMLElement).onclick = function () {
                that.EditElement = i;
                that.idEditElement = that.arrayOfOperations[that.EditElement].id;
                document.getElementById('popup').classList.remove('popup-close');
            }
        }

        this.buttonElement = document.getElementById('popupNo');
        this.buttonElement.onclick = function () {
            document.getElementById('popup').classList.add('popup-close');
        }

        this.buttonElement = document.getElementById('popupYes');
        this.buttonElement.onclick = function () {
            that.deleteOperation(that.idEditElement);
            document.getElementById('popup').classList.add('popup-close');
        }


        this.buttonElement = document.getElementById('buttonEditClose');
        this.buttonElement.onclick = function () {
            document.getElementById('editBox').className = 'none';
            document.getElementById('rightPartMainBox').className = 'grid';
        }

        this.buttonElement = document.getElementById('buttonEditSave');
        this.buttonElement.onclick = function () {

            console.log(that.operation);

            let editId: number = that.operation.id;
            let editType : string = document.getElementById('editType').innerText;
            let editCategory: string = document.getElementById('editCategory').innerText;
            let editSum : number = Number(document.getElementById('editSum').innerText);
            let editDate:string = document.getElementById('editDate').innerText;
            let editComment:string = document.getElementById('editComment').innerText;

            (editType ===  'Расход')? (editType = 'expense') : (editType = 'income');
            that.updateOperation(editId, editType, editCategory, editSum, editDate, editComment);

        }


        this.buttonElement = document.getElementById('createIncome');
        this.buttonElement.onclick = function () {
            document.getElementById('rightPartMainBox').className = 'none';
            document.getElementById('createBox').className = 'grid';
            document.getElementById('form').reset();
            document.getElementById('createType').innerText = 'Доход';

            that.getCategoriesIncome();

        }
        this.buttonElement = document.getElementById('createExpense');
        this.buttonElement.onclick = function () {
            document.getElementById('rightPartMainBox').className = 'none';
            document.getElementById('createBox').className = 'grid';
            document.getElementById('form').reset();
            document.getElementById('createType').innerText = 'Расход';

            that.getCategoriesExpense();
        }


        this.buttonElement = document.getElementById('buttonCreateSave');
        this.buttonElement.onclick = function () {

            let createType:string = document.getElementById('createType').innerText;
            let createCategory : string = document.getElementById('createCategory').innerText;
            console.log(createCategory);
            if (createCategory === '') {
                alert('Сначала необходимо создать категорию дохода/расхода на вкладке Категории !');
            } else {
                let createSum:number = Number(document.getElementById('createSum').innerText);
                let createDate: string = document.getElementById('createDate').innerText;
                let createComment : string = document.getElementById('createComment').innerText;

                (createType ===  'Расход')? (createType = 'expense') : (createType = 'income');
                that.createOperation( createType, createCategory, createSum, createDate, createComment);
            }
        }

        this.buttonElement = document.getElementById('buttonCreateClose');
        this.buttonElement.onclick = function () {
            document.getElementById('createBox').className = 'none';
            document.getElementById('rightPartMainBox').className = 'grid';
        }
    }
}


