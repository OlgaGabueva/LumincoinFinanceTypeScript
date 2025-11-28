import {CustomHttp} from "../tokens/custom-http";
import config from "../tokens/config";
import {Auth} from "../tokens/auth";
import {UserInfoType} from "../types/user-info.type";
import {BalanceType} from "../types/balance-response.type";


export class Navigation {
    readonly page:string;
    private menu_open:boolean;
    private logoutElement: HTMLElement | null;
    private buttonElement: HTMLElement | null;


    constructor(page) {


        this.page = page;
        this.menu_open = false;
        console.log(this.menu_open);


        this.navigationMenu();
        this.getBalance();

        const userInfo:UserInfoType|null = Auth.getUserInfo();
        if (userInfo) {
            document.getElementById('userName').innerText = userInfo.fullName;
            console.log(userInfo.fullName );
        }


        this.logoutElement = document.getElementById('logout');
        this.logoutElement.onclick = function ():void {
            Auth.logout();
            location.href = '#/index';
        };

    }

    private navigationMenu(): void {
        this.buttonElement = document.getElementById('mainButton');
        if (this.buttonElement) {
            this.buttonElement.onclick = function (): void {
                location.href = '#/main';
            };
        }

        this.buttonElement = document.getElementById('operationsButton');
        if (this.buttonElement) {
            this.buttonElement.onclick = function (): void {
                location.href = '#/operations';
            };
        }


        if (this.page === 'income') {
            this.menuOpen();
            document.getElementById('expensesButton').classList.remove('add-style3');
            document.getElementById('incomesButton').classList.add('add-style2');
        }
        if (this.page === 'expense') {
           this.menuOpen();
           document.getElementById('incomesButton').classList.remove('add-style2');
           document.getElementById('expensesButton').classList.add('add-style3');

        }

        const that:this = this;
        this.buttonElement = document.getElementById('categoriesButton');
        if (this.buttonElement) {
            this.buttonElement.onclick = function (): void {
                if (that.menu_open) {
                    that.menuClose();
                } else {
                    that.menuOpen();
                }
            };
        }



        this.buttonElement = document.getElementById('incomesButton');
        if (this.buttonElement) {
            this.buttonElement.onclick = function (): void {
                location.href = '#/income';
            };
        }

        this.buttonElement = document.getElementById('expensesButton');
        if (this.buttonElement) {
            this.buttonElement.onclick = function () {
                location.href = '#/expense';
            };
        }

    }



    private menuOpen () {
        document.getElementById('categoriesButton').classList.remove('rounded');
        document.getElementById('categoriesButton').classList.add('add-style1');
        document.getElementById('down_menu').classList.remove('menu_close');
        document.getElementById('additional-border').classList.add('additional-border');
        document.getElementById('svg').classList.remove('rotate');
        this.menu_open = true;
    }

    private menuClose () {
        document.getElementById('categoriesButton').classList.add('rounded');
        document.getElementById('categoriesButton').classList.remove('add-style1');
        document.getElementById('down_menu').classList.add('menu_close');
        document.getElementById('additional-border').classList.remove('additional-border');
        document.getElementById('svg').classList.add('rotate');
        this.menu_open = false;
    }

     private async getBalance(): Promise<void> {
            try {
                const result: BalanceType = await CustomHttp.request(config.host + '/balance','GET' );
                if (result) {
                    document.getElementById('balance').innerText = '' ;
                    document.getElementById('balance').innerText = String((result.balance)) ;
                }
            } catch (error) {
                console.log(error);
            }
    }


}